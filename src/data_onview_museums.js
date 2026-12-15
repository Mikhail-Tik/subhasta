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
  },
  {
    "venueId": "msk-tchaikovsky-hall",
    "city": "Moscow",
    "name": [
      "Концертный зал имени П. И. Чайковского",
      "Tchaikovsky Concert Hall"
    ],
    "address": [
      "Триумфальная площадь, 4",
      "4 Triumfalnaya Square"
    ],
    "lat": 55.768919,
    "lon": 37.596348,
    "url": "https://meloman.ru/hall/koncertnyj-zal-chajkovskogo/"
  },
  {
    "venueId": "msk-mhat-chekhov",
    "city": "Moscow",
    "name": [
      "МХТ имени А. П. Чехова",
      "Chekhov Moscow Art Theatre"
    ],
    "address": [
      "Камергерский переулок, 3",
      "3 Kamergersky Lane"
    ],
    "lat": 55.760236,
    "lon": 37.612991,
    "url": "https://mxat.ru/o-teatre/contacti/"
  },
  {
    "venueId": "msk-theatre-of-nations",
    "city": "Moscow",
    "name": [
      "Театр Наций",
      "Theatre of Nations"
    ],
    "address": [
      "Петровский переулок, 3",
      "3 Petrovsky Lane"
    ],
    "lat": 55.765773,
    "lon": 37.612971,
    "url": "https://theatreofnations.ru/contacts/"
  },
  {
    "venueId": "msk-stanislavsky-electrotheatre",
    "city": "Moscow",
    "name": [
      "Электротеатр Станиславский",
      "Stanislavsky Electrotheatre"
    ],
    "address": [
      "Тверская улица, 23, стр. 1",
      "23 Tverskaya Street, building 1"
    ],
    "lat": 55.766761,
    "lon": 37.600899,
    "url": "https://electrotheatre.ru/theatre/contacts/"
  },
  {
    "venueId": "msk-fomenko-new",
    "city": "Moscow",
    "name": [
      "Мастерская Петра Фоменко · Новая сцена",
      "Pyotr Fomenko Workshop Theatre · New Stage"
    ],
    "address": [
      "Набережная Тараса Шевченко, 29",
      "29 Tarasa Shevchenko Embankment"
    ],
    "lat": 55.743437,
    "lon": 37.535257,
    "url": "https://fomenki.ru/way/"
  },
  {
    "venueId": "msk-zaryadye-hall",
    "city": "Moscow",
    "name": [
      "Концертный зал «Зарядье»",
      "Zaryadye Concert Hall"
    ],
    "address": [
      "Улица Варварка, 6, стр. 4",
      "6 Varvarka Street, building 4"
    ],
    "lat": 55.751287,
    "lon": 37.631405,
    "url": "https://zaryadyehall.ru/contacts/"
  },
  {
    "venueId": "msk-bolshoi-historic",
    "city": "Moscow",
    "name": [
      "Большой театр · Историческая сцена",
      "Bolshoi Theatre · Historic Stage"
    ],
    "address": [
      "Театральная площадь, 1",
      "1 Teatralnaya Square"
    ],
    "lat": 55.760056,
    "lon": 37.618672,
    "url": "https://benois.theatre.ru/massmedia/news/#36622"
  },
  {
    "venueId": "msk-zotov",
    "city": "Moscow",
    "name": [
      "Центр «Зотов»",
      "Zotov Centre"
    ],
    "address": [
      "Ходынская ул., 2, стр. 1",
      "2 Khodynskaya Street, building 1"
    ],
    "lat": 55.770304,
    "lon": 37.564608,
    "url": "https://centrezotov.ru/contacts/"
  },
  {
    "venueId": "msk-shchusev",
    "city": "Moscow",
    "name": [
      "Музей архитектуры им. А. В. Щусева",
      "Shchusev Museum of Architecture"
    ],
    "address": [
      "ул. Воздвиженка, 5/25",
      "5/25 Vozdvizhenka Street"
    ],
    "lat": 55.752475,
    "lon": 37.607278,
    "url": "https://muar.ru/posetitelyam/"
  },
  {
    "venueId": "msk-melnikov-house",
    "city": "Moscow",
    "name": [
      "Дом Мельникова",
      "Melnikov House"
    ],
    "address": [
      "Кривоарбатский пер., 10",
      "10 Krivoarbatsky Lane"
    ],
    "lat": 55.747988286046,
    "lon": 37.58921723677,
    "url": "https://muar.ru/dom-melnikova/"
  },
  {
    "venueId": "msk-scriabin",
    "city": "Moscow",
    "name": [
      "Мемориальный музей А. Н. Скрябина",
      "Scriabin Memorial Museum"
    ],
    "address": [
      "Большой Николопесковский пер., 11",
      "11 Bolshoy Nikolopeskovsky Lane"
    ],
    "lat": 55.750779,
    "lon": 37.590069,
    "url": "https://scriabinmuseum.ru/contacts/"
  },
  {
    "venueId": "msk-voznesensky",
    "city": "Moscow",
    "name": [
      "Центр Вознесенского",
      "Voznesensky Centre"
    ],
    "address": [
      "Большая Ордынка, 46, стр. 3",
      "46 Bolshaya Ordynka Street, building 3"
    ],
    "lat": 55.73556,
    "lon": 37.624013,
    "url": "https://www.voznesenskycenter.ru/visit/"
  },
  {
    "venueId": "msk-bulgakov-flat",
    "city": "Moscow",
    "name": [
      "Музей Михаила Булгакова · Нехорошая квартира",
      "Bulgakov Museum · The Bad Apartment"
    ],
    "address": [
      "Большая Садовая ул., 10, подъезд 6, кв. 50",
      "10 Bolshaya Sadovaya Street, entrance 6, flat 50"
    ],
    "lat": 55.766928,
    "lon": 37.593881,
    "url": "https://bulgakovmuseum.ru/contacts"
  },
  {
    "venueId": "msk-bulgakov-pirogovskaya",
    "city": "Moscow",
    "name": [
      "Музей Михаила Булгакова на Большой Пироговской",
      "Bulgakov Museum on Bolshaya Pirogovskaya"
    ],
    "address": [
      "Большая Пироговская ул., 35А",
      "35A Bolshaya Pirogovskaya Street"
    ],
    "lat": 55.729251,
    "lon": 37.565658,
    "url": "https://bulgakovmuseum.ru/contacts"
  },
  {
    "venueId": "msk-bulgakov-arbat",
    "city": "Moscow",
    "name": [
      "Центр Булгакова на Арбате",
      "Bulgakov Centre on the Arbat"
    ],
    "address": [
      "Большой Афанасьевский пер., 35–37, стр. 4",
      "35–37 Bolshoy Afanasyevsky Lane, building 4"
    ],
    "lat": 55.748062,
    "lon": 37.59727,
    "url": "https://bulgakovmuseum.ru/contacts"
  },
  {
    "venueId": "msk-peredelkino",
    "city": "Moscow",
    "name": [
      "Дом творчества Переделкино",
      "Peredelkino House of Creativity"
    ],
    "address": [
      "Переделкино, ул. Погодина, 4, стр. 5",
      "4 Pogodina Street, building 5, Peredelkino"
    ],
    "lat": 55.657311,
    "lon": 37.334352,
    "url": "https://pro-peredelkino.org/events/masterskaya-ekslibrisa"
  },
  {
    "venueId": "msk-peredelkino-library",
    "city": "Moscow",
    "name": [
      "Переделкино · Библиотека Дома творчества",
      "Peredelkino · House of Creativity Library"
    ],
    "address": [
      "Переделкино, ул. Погодина, 4, корп. 2, 2-й этаж",
      "4 Pogodina Street, block 2, second floor, Peredelkino"
    ],
    "lat": 55.656966,
    "lon": 37.333875,
    "url": "https://pro-peredelkino.org/events/klub-chteniya-poezii"
  },
  {
    "venueId": "msk-bulgakov-house",
    "city": "Moscow",
    "name": [
      "Музей-театр «Булгаковский дом»",
      "Bulgakov House Museum and Theatre"
    ],
    "address": [
      "Большая Садовая ул., 10, подъезд 1",
      "10 Bolshaya Sadovaya Street, entrance 1"
    ],
    "lat": 55.7672422,
    "lon": 37.5936706,
    "url": "https://dombulgakova.ru/kontakty/"
  },
  {
    "venueId": "spb-bdt-fontanka",
    "city": "Saint Petersburg",
    "name": [
      "БДТ им. Г. А. Товстоногова · Фонтанка",
      "Tovstonogov Bolshoi Drama Theatre · Fontanka"
    ],
    "address": [
      "наб. реки Фонтанки, 65",
      "65 Fontanka River Embankment"
    ],
    "lat": 59.927467,
    "lon": 30.33092,
    "url": "https://bdt.spb.ru/kak-doekhat/"
  },
  {
    "venueId": "spb-bdt-kamenny",
    "city": "Saint Petersburg",
    "name": [
      "Вторая сцена БДТ · Каменноостровский театр",
      "BDT Second Stage · Kamennoostrovsky Theatre"
    ],
    "address": [
      "пл. Старого Театра, 13",
      "13 Starogo Teatra Square"
    ],
    "lat": 59.976703,
    "lon": 30.275421,
    "url": "https://bdt.spb.ru/kak-doekhat/"
  },
  {
    "venueId": "spb-sevcable-port",
    "city": "Saint Petersburg",
    "name": [
      "Севкабель Порт",
      "Sevcable Port"
    ],
    "address": [
      "Кожевенная линия, 40",
      "40 Kozhevennaya Line"
    ],
    "lat": 59.924172,
    "lon": 30.240778,
    "url": "https://sevcableport.ru/"
  },
  {
    "venueId": "spb-new-holland",
    "city": "Saint Petersburg",
    "name": [
      "Новая Голландия",
      "New Holland Island"
    ],
    "address": [
      "наб. Адмиралтейского канала, 2",
      "2 Admiralty Canal Embankment"
    ],
    "lat": 59.92952572373,
    "lon": 30.290452212622,
    "url": "https://www.newhollandsp.ru/visitors/"
  },
  {
    "venueId": "spb-theatre-museum",
    "city": "Saint Petersburg",
    "name": [
      "Театральный музей",
      "Theatre Museum"
    ],
    "address": [
      "ул. Зодчего Росси, 2А",
      "2A Zodchego Rossi Street"
    ],
    "lat": 59.931031,
    "lon": 30.336675,
    "url": "https://theatremuseum.ru/page/contact"
  },
  {
    "venueId": "spb-sheremetev-palace",
    "city": "Saint Petersburg",
    "name": [
      "Шереметевский дворец · Музей музыки",
      "Sheremetev Palace · Museum of Music"
    ],
    "address": [
      "наб. реки Фонтанки, 34",
      "34 Fontanka River Embankment"
    ],
    "lat": 59.936539,
    "lon": 30.345436,
    "url": "https://theatremuseum.ru/page/contact"
  },
  {
    "venueId": "spb-rimsky-korsakov",
    "city": "Saint Petersburg",
    "name": [
      "Музей-квартира Н. А. Римского-Корсакова",
      "Rimsky-Korsakov Apartment Museum"
    ],
    "address": [
      "Загородный пр., 28",
      "28 Zagorodny Avenue"
    ],
    "lat": 59.924576,
    "lon": 30.340921,
    "url": "https://theatremuseum.ru/page/contact"
  },
  {
    "venueId": "spb-myth-gallery",
    "city": "Saint Petersburg",
    "name": [
      "Галерея MYTH",
      "MYTH Gallery"
    ],
    "address": [
      "ул. Чайковского, 61",
      "61 Chaykovskogo Street"
    ],
    "lat": 59.946295,
    "lon": 30.360736,
    "url": "https://mythgallery.art/kontaktyi"
  },
  {
    "venueId": "spb-dom-radio-nevsky",
    "city": "Saint Petersburg",
    "name": [
      "Дом Радио · Невский, 62",
      "Dom Radio · 62 Nevsky"
    ],
    "address": [
      "Невский пр., 62",
      "62 Nevsky Avenue"
    ],
    "lat": 59.933974,
    "lon": 30.339763,
    "url": "https://dom.radio/"
  },
  {
    "venueId": "spb-mikhailovsky",
    "city": "Saint Petersburg",
    "name": [
      "Михайловский театр",
      "Mikhailovsky Theatre"
    ],
    "address": [
      "пл. Искусств, 1",
      "1 Arts Square"
    ],
    "lat": 59.937891,
    "lon": 30.329244,
    "url": "https://mikhailovsky.ru/contacts/"
  },
  {
    "venueId": "spb-mariinsky",
    "city": "Saint Petersburg",
    "name": [
      "Мариинский театр · Историческая сцена",
      "Mariinsky Theatre · Historic Stage"
    ],
    "address": [
      "Театральная пл., 1",
      "1 Theatre Square"
    ],
    "lat": 59.92566,
    "lon": 30.295962,
    "url": "https://visit-petersburg.ru/leisure/places/tp-194413-mariinskiy-teatr/"
  },
  {
    "venueId": "spb-mariinsky-2",
    "city": "Saint Petersburg",
    "name": [
      "Мариинский-2 · Новая сцена",
      "Mariinsky II · New Stage"
    ],
    "address": [
      "ул. Декабристов, 34",
      "34 Dekabristov Street"
    ],
    "lat": 59.925258,
    "lon": 30.29418,
    "url": "https://visit-petersburg.ru/leisure/places/tp-197104-teatr-mariinskiy-2/"
  },
  {
    "venueId": "spb-mariinsky-concert",
    "city": "Saint Petersburg",
    "name": [
      "Концертный зал Мариинского театра",
      "Mariinsky Concert Hall"
    ],
    "address": [
      "ул. Писарева, 20 · вход с ул. Декабристов, 37",
      "20 Pisareva Street · entrance at 37 Dekabristov Street"
    ],
    "lat": 59.925236,
    "lon": 30.287374,
    "url": "https://visit-petersburg.ru/leisure/places/kontsertnyy-zal-mariinskogo-teatra/"
  },
  {
    "venueId": "spb-philharmonia",
    "city": "Saint Petersburg",
    "name": [
      "Петербургская филармония им. Д. Д. Шостаковича · Большой зал",
      "St Petersburg Philharmonia · Grand Hall"
    ],
    "address": [
      "Михайловская ул., 2",
      "2 Mikhailovskaya Street"
    ],
    "lat": 59.936061,
    "lon": 30.331481,
    "url": "https://spbcult.ru/places/bolshoy-zal-sankt-peterburgskoy-akademicheskoy-filarmonii-im-d-d-shostakovicha/"
  },
  {
    "venueId": "spb-brodsky",
    "city": "Saint Petersburg",
    "name": [
      "Полторы комнаты · Музей Иосифа Бродского",
      "One and a Half Rooms · Joseph Brodsky Museum"
    ],
    "address": [
      "ул. Короленко, 14",
      "14 Korolenko Street"
    ],
    "lat": 59.942744,
    "lon": 30.350289,
    "url": "https://brodsky.online/"
  },
  {
    "venueId": "spb-anna-nova",
    "city": "Saint Petersburg",
    "name": [
      "Галерея Anna Nova",
      "Anna Nova Gallery"
    ],
    "address": [
      "ул. Жуковского, 28",
      "28 Zhukovskogo Street"
    ],
    "lat": 59.936039,
    "lon": 30.359697,
    "url": "https://www.annanova-gallery.ru/contacts/"
  },
  {
    "venueId": "msk-tretyakov-engineering",
    "city": "Moscow",
    "name": [
      "Третьяковская галерея, Инженерный корпус",
      "Tretyakov Gallery, Engineering Building"
    ],
    "address": [
      "Лаврушинский переулок, 12",
      "12 Lavrushinsky Lane"
    ],
    "lat": 55.740879373723,
    "lon": 37.621100628851,
    "url": "https://www.tretyakovgallery.ru/for-visitors/museums/inzhenernyy-korpus/"
  },
  {
    "venueId": "msk-tretyakov-kadashi",
    "city": "Moscow",
    "name": [
      "Третьяковская галерея на Кадашёвской набережной",
      "Tretyakov Gallery, Kadashevskaya Embankment"
    ],
    "address": [
      "Кадашёвская набережная, 12",
      "12 Kadashevskaya Embankment"
    ],
    "lat": 55.74301,
    "lon": 37.618767,
    "url": "https://www.tretyakovgallery.ru/for-visitors/museums/korpus-na-kadashevskoi-naberejnoi/"
  },
  {
    "venueId": "spb-rusmuseum-engineers-castle",
    "city": "Saint Petersburg",
    "name": [
      "Русский музей, Михайловский (Инженерный) замок",
      "State Russian Museum, St Michael’s Castle"
    ],
    "address": [
      "Садовая ул., 2",
      "2 Sadovaya Street"
    ],
    "lat": 59.941587,
    "lon": 30.337257,
    "url": "https://rusmuseum.ru/museums/mikhailovsky-castle/"
  },
  {
    "venueId": "new-york-isaw",
    "city": "New York",
    "name": [
      "Институт изучения древнего мира Нью-Йоркского университета",
      "Institute for the Study of the Ancient World, NYU"
    ],
    "address": [
      "Восточная 84-я улица, 15",
      "15 East 84th Street"
    ],
    "lat": 40.7800127,
    "lon": -73.9601947,
    "url": "https://isaw.nyu.edu/exhibitions/visit"
  },
  {
    "venueId": "new-york-moma",
    "city": "New York",
    "name": [
      "Нью-Йоркский музей современного искусства (MoMA)",
      "Museum of Modern Art (MoMA)"
    ],
    "address": [
      "Западная 53-я улица, 11",
      "11 West 53rd Street"
    ],
    "lat": 40.76118664,
    "lon": -73.97700363,
    "url": "https://data.cityofnewyork.us/resource/fn6f-htvy.json?name=Museum%20of%20Modern%20Art%20%28MoMA%29"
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
      ],
      "extraUrl": "https://www.tretyakovgallery.ru/upload/medialibrary/c5c/c5ced29ea7def9be9444e32404d23f32.pdf#page=5"
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "На странице выставки совпадают композиция и датировка 1884–1888. Тот же холст отмечен под № 4 на плане ретроспективы 2019 года. Репин продолжал писать фигуру ссыльного и после покупки картины Третьяковым.",
      "The composition and 1884–88 date match the exhibition image. The 2019 retrospective plan identifies the same canvas as no. 4. Repin continued working on the returning exile after Tretyakov bought the painting."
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
    "show": {
      "venueId": "msk-ges-2",
      "city": "Moscow",
      "venue": "GES-2 House of Culture",
      "title": "Still Life. Portrait. Landscape. After Genre",
      "titleRu": "Натюрморт. Портрет. Пейзаж. После жанра",
      "url": "https://ges-2.org/projects/still-life-portrait-landscape-after-genre",
      "extraUrl": "https://cdn.v-a-c.org/v-a-c-static/store/document/891/file/c2305bf863ddc010683c2180d86cbdfa.pdf#page=20",
      "from": "2026-10-15",
      "to": "2027-04-25"
    },
    "note": [
      "В путеводителе «ГЭС-2» под № 2.4 указаны Эрмитаж, название, 1903 год и масло на холсте. Размеры 65 × 100 см и подпись справа внизу сверены по каталогу собрания.",
      "The GES-2 guide, no. 2.4, specifies the Hermitage, title, 1903 and oil on canvas. The collection record supplies the 65 × 100 cm format and the lower-right signature."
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
  },
  {
    "id": "ru-bakst-gritsenko-costume",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Design for L. P. Gritsenko-Bakst",
    "titleRu": "Эскиз костюма для Л.П. Гриценко-Бакст",
    "year": "1903",
    "medium": [
      "Бумага, гуашь, графитный карандаш",
      "Gouache and graphite on paper"
    ],
    "size": "27.2 × 18 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Р-2663",
      "url": "https://my.tretyakov.ru/app/masterpiece/20570",
      "provenance": [
        "ГТГ, инв. Р-2663. Источник поступления в электронной карточке не указан.",
        "Tretyakov Gallery, inventory Р-2663. The online entry gives no acquisition source."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-engineering",
      "from": "2026-11-10",
      "to": "2027-04-18",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vystavka-lev-bakst/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Engineering Building",
      "titleRu": "Лев Бакст",
      "title": "Léon Bakst"
    },
    "note": [
      "На обеих репродукциях совпадают широкая шляпа, светлый воротник и подпись под подолом. На странице выставки фамилия модели сокращена до Гриценко.",
      "The broad hat, pale collar and signature below the hem match in both images. The exhibition caption shortens the sitter’s surname to Gritsenko."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-gritsenko-portrait",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Portrait of L. P. Gritsenko-Bakst",
    "titleRu": "Портрет Л.П. Гриценко-Бакст",
    "year": "1902–1903",
    "medium": [
      "Холст, темпера",
      "Tempera on canvas"
    ],
    "size": "43.8 × 36 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "26593",
      "url": "https://my.tretyakov.ru/app/masterpiece/20400",
      "provenance": [
        "ГТГ, инв. 26593. Источник поступления в электронной карточке не указан.",
        "Tretyakov Gallery, inventory 26593. The online entry gives no acquisition source."
      ],
      "extraUrl": "https://www.tretyakovgallery.ru/exhibitions/o/vystavka-lev-bakst/"
    },
    "show": null,
    "note": [
      "В каталоге виден погрудный портрет в чёрном. На выставочной странице под тем же названием женщина в белом стоит у балюстрады. Совпадения имени и года недостаточно.",
      "The catalogue shows a bust-length portrait in black. The exhibition image with the same title shows a woman in white at a balustrade. The shared name and date do not establish a match."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-katerina",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Costume Design for Katerina in A. N. Ostrovsky’s The Storm (unrealised production)",
    "titleRu": "Эскиз костюма Катерины к постановке пьесы А.Н. Островского «Гроза» (постановка не осуществлена)",
    "year": "1920",
    "medium": [
      "Бумага, акварель, белила, графитный карандаш",
      "Watercolour, white pigment and graphite on paper"
    ],
    "size": "34.3 × 25.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "4401",
      "url": "https://my.tretyakov.ru/app/masterpiece/9037",
      "provenance": [
        "Поступило от автора, 1920.",
        "Received from the artist in 1920."
      ]
    },
    "show": null,
    "note": [
      "Псковский театр готовил «Грозу» в 1918–1920 годах. Премьера не состоялась, а эскиз Катерины поступил от самого художника.",
      "A theatre in Pskov prepared The Storm in 1918–20. The production never opened, but the artist passed his design for Katerina to the gallery."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-soldier-doll",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Soldier with a Doll. Costume Design for J. Bayer’s Ballet The Fairy Doll",
    "titleRu": "Солдат с куклой. Эскиз костюма к балету И. Байера «Фея кукол»",
    "year": "1903",
    "medium": [
      "Бумага, акварель, графитный карандаш",
      "Watercolour and graphite on paper"
    ],
    "size": "28.2 × 17.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Р-687",
      "url": "https://my.tretyakov.ru/app/masterpiece/20490",
      "provenance": [
        "ГТГ, инв. Р-687. Источник поступления в электронной карточке не указан.",
        "Tretyakov Gallery, inventory Р-687. The online entry gives no acquisition source."
      ]
    },
    "show": null,
    "note": [
      "В дате легко ошибиться. Венская премьера «Феи кукол» прошла в 1888 году, а Бакст работал над петербургской постановкой 1903 года.",
      "Two dates matter here. The Fairy Doll premiered in Vienna in 1888. Bakst worked on the St Petersburg production of 1903."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-matchmaker",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "The Matchmaker. Costume Design for Chout (1915), music by S. Prokofiev, staged by M. Larionov and T. Slavinsky. Première at the Théâtre de la Gaîté-Lyrique, Paris, 17 May 1921",
    "titleRu": "Сваха. Эскиз костюма к балету «Шут». 1915. Музыка С. Прокофьева, постановка М. Ларионова, Т. Славинского; премьера: 17 мая 1921, театр Гэтэ Лирик, Париж",
    "year": "1915",
    "medium": [
      "Бумага на картоне, графитный карандаш, гуашь",
      "Graphite and gouache on paper mounted on card"
    ],
    "size": "54 × 44.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Р-4652",
      "url": "https://my.tretyakov.ru/app/masterpiece/8949",
      "provenance": [
        "Дар А.К. Ларионовой-Томилиной, 1989.",
        "Gift of A. K. Larionova-Tomilina, 1989."
      ]
    },
    "show": null,
    "note": [
      "Эскиз опережает парижскую премьеру на шесть лет. Бумага «Свахи» наклеена на картон, у «Солдата» в графе материала указана только бумага.",
      "The drawing predates the Paris première by six years. The Matchmaker is mounted on card. The Soldier lists only paper as its support."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-soldier",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "The Soldier. Costume Design for Chout, music by S. Prokofiev, staged by M. Larionov and T. Slavinsky. Première at the Théâtre de la Gaîté-Lyrique, Paris, 17 May 1921",
    "titleRu": "Солдат. Эскиз костюма к балету «Шут». Музыка С. Прокофьева, постановка М. Ларионова, Т. Славинского. Премьера: 17 мая 1921, Париж. Театр Гетэ-Лирик",
    "year": "1915",
    "medium": [
      "Бумага, графитный карандаш, гуашь",
      "Graphite and gouache on paper"
    ],
    "size": "54 × 37.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Р-4709",
      "url": "https://my.tretyakov.ru/app/masterpiece/8952",
      "provenance": [
        "Дар А.К. Ларионовой-Томилиной, 1989.",
        "Gift of A. K. Larionova-Tomilina, 1989."
      ]
    },
    "show": null,
    "note": [
      "Попробуйте найти лихо сдвинутую фуражку. «Солдат» и «Сваха» одинаковой высоты, но лист с солдатом на 6,7 см уже.",
      "Look for the cap at a jaunty angle. The Soldier and The Matchmaker are the same height, but the soldier’s sheet is 6.7 cm narrower."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lissitzky-stage-plan",
    "artist": "El Lissitzky",
    "artistRu": "Эль Лисицкий",
    "title": "Plan for the Stage Structure of I Want a Child at V. E. Meyerhold’s Theatre",
    "titleRu": "Проект сценической конструкции для спектакля «Хочу ребенка» в театре В.Э. Мейерхольда. План",
    "year": "1928",
    "medium": [
      "Калька, графитный карандаш",
      "Graphite on tracing paper"
    ],
    "size": "17 × 21.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "АРХ ГР-3568",
      "url": "https://my.tretyakov.ru/app/masterpiece/9067",
      "provenance": [
        "Приобретено у С.Х. Лисицкой-Кюпперс, вдовы художника, Новосибирск, 1959.",
        "Purchased from the artist’s widow Sophie Lissitzky-Küppers, Novosibirsk, 1959."
      ]
    },
    "show": null,
    "note": [
      "Лисицкий рисовал план сцены карандашом на кальке. Размеры 17 × 21,8 см относятся к самому листу.",
      "Lissitzky drew the stage plan in graphite on tracing paper. The measurements of 17 × 21.8 cm refer to the sheet."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lissitzky-tairov",
    "artist": "El Lissitzky",
    "artistRu": "Эль Лисицкий",
    "title": "Cover for A. Tairov’s The Liberated Theatre. A Director’s Notes",
    "titleRu": "Обложка книги А. Таирова «Освобожденный театр. Записки режиссера»",
    "year": "1923",
    "medium": [
      "Бумага желтая, бумага папиросная, графитный карандаш, цветная тушь",
      "Graphite and coloured ink on yellow paper and tissue paper"
    ],
    "size": "21.8 × 17 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "РС-1850/1",
      "url": "https://my.tretyakov.ru/app/masterpiece/9038",
      "provenance": [
        "Приобретено у С.Х. Лисицкой-Кюпперс, вдовы художника (Новосибирск), через Дирекцию художественных выставок и панорам, 1959.",
        "Purchased from the artist’s widow Sophie Lissitzky-Küppers in Novosibirsk via the Directorate of Art Exhibitions and Panoramas, 1959."
      ]
    },
    "show": null,
    "note": [
      "Обложку первого русского издания 1921 года создала Александра Экстер. Лист Лисицкого в каталоге датирован 1923 годом.",
      "Alexandra Exter designed the first Russian edition’s cover in 1921. The catalogue dates Lissitzky’s sheet to 1923."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-sacred-dance",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Siamese Sacred Dance",
    "titleRu": "Сиамский священный танец",
    "year": "1901",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "73.2 × 109.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "6098",
      "url": "https://my.tretyakov.ru/app/masterpiece/10880",
      "provenance": [
        "Приобретено у С.Д. Малентовича, 1926.",
        "Purchased from S. D. Malentovich in 1926."
      ]
    },
    "show": null,
    "note": [
      "Посмотрите на фигуры за танцорами. Музей прослеживает этот фон до декорации балета «Синий бог» 1912 года.",
      "Look at the figures behind the dancers. The museum traces this backdrop to the 1912 ballet Le Dieu bleu."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-chaliapin-tretyakov",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Portrait of F. I. Chaliapin",
    "titleRu": "Портрет Ф.И. Шаляпина",
    "year": "1905",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "65 × 46.1 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9104",
      "url": "https://my.tretyakov.ru/app/masterpiece/10809",
      "provenance": [
        "Поступило из Государственного музея нового западного искусства, 1927.",
        "From the State Museum of New Western Art, 1927."
      ],
      "extraUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._portret_artista_f._i._shalyapina._1911._zh-4332/index.php"
    },
    "show": null,
    "note": [
      "В Отрадине в 1905 году Шаляпин читает у окна. Оба портрета Коровина высотой 65 см. Московский холст вертикальный, а версия 1911 года из Русского музея — горизонтальная.",
      "Chaliapin reads by the window in Otradino in 1905. Both portraits by Korovin are 65 cm high. The Moscow canvas is upright, while the Russian Museum’s 1911 portrait is horizontal."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-ostrovsky",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Portrait of A. N. Ostrovsky",
    "titleRu": "Портрет А.Н. Островского",
    "year": "1871",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "103.5 × 80.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "385",
      "url": "https://my.tretyakov.ru/app/masterpiece/8406",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1871 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1871."
      ]
    },
    "show": null,
    "note": [
      "Третьяков приобрёл портрет драматурга в год его создания. Почти полвека спустя Кустодиев нарисовал Катерину для постановки «Грозы».",
      "Tretyakov acquired the playwright’s portrait the year it was painted. Nearly half a century later Kustodiev designed Katerina’s costume for The Storm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vasnetsov-snow-maiden",
    "artist": "Viktor Vasnetsov",
    "artistRu": "Виктор Васнецов",
    "title": "The Snow Maiden",
    "titleRu": "Снегурочка",
    "year": "1899",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "115 × 79.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "24698",
      "url": "https://my.tretyakov.ru/app/masterpiece/10898",
      "provenance": [
        "Поступило из Государственного музейного фонда (собрание М.П. Рябушинского), 1917.",
        "From the State Museum Fund, M. P. Ryabushinsky collection, 1917."
      ]
    },
    "show": null,
    "note": [
      "Домашняя постановка пьесы Островского подсказала Васнецову сюжет. Музей упоминает выставку 1899 года в Академии художеств, но точных дат показа полотна не приводит.",
      "A private staging of Ostrovsky’s play inspired Vasnetsov. The museum mentions an 1899 exhibition at the Academy of Arts without giving exact dates for the painting’s display."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-harlequin-lady",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Harlequin and a Lady",
    "titleRu": "Арлекин и дама",
    "year": "1912",
    "medium": [
      "Бумага на картоне, гуашь",
      "Gouache on paper mounted on card"
    ],
    "size": "62.2 × 47.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5322",
      "url": "https://my.tretyakov.ru/app/masterpiece/10448",
      "provenance": [
        "Поступило из собрания Е.П. Носовой, 1917.",
        "From the collection of E. P. Nosova, 1917."
      ]
    },
    "show": null,
    "note": [
      "Сравните двух Арлекинов Сомова. Лист 1912 года с дамой высотой больше 60 см, акварель с фигурой Смерти — всего 17 см.",
      "Compare Somov’s two Harlequins. The 1912 design with the lady is over 60 cm high. The watercolour with Death measures just 17 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-harlequin-death",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Harlequin and Death",
    "titleRu": "Арлекин и Смерть",
    "year": "1907",
    "medium": [
      "Бумага, акварель, гуашь",
      "Watercolour and gouache on paper"
    ],
    "size": "17 × 12 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9895",
      "url": "https://my.tretyakov.ru/app/masterpiece/9015",
      "provenance": [
        "Поступило из Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "В этом небольшом листе 1907 года музей различает акварель и гуашь. В «Арлекине и даме» из собрания Носовой указана одна гуашь.",
      "The museum identifies both watercolour and gouache on this small sheet from 1907. Harlequin and a Lady from Nosova’s collection lists gouache alone."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-lyubatovich",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Portrait of T. S. Lyubatovich",
    "titleRu": "Портрет Т.С. Любатович",
    "year": "1889",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "107 × 81.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Ж-841",
      "url": "https://my.tretyakov.ru/app/masterpiece/177978",
      "provenance": [
        "Приобретено у Е.К. Михайлова, Феодосия, 1977.",
        "Purchased from E. K. Mikhailov, Feodosia, in 1977."
      ]
    },
    "show": null,
    "note": [
      "Татьяна Любатович пела в Русской частной опере Саввы Мамонтова. Музей датирует её портрет 1889 годом, покупку в Феодосии — 1977-м.",
      "Tatyana Lyubatovich sang with Savva Mamontov’s Russian Private Opera. The museum dates her portrait to 1889 and the purchase in Feodosia to 1977."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-in-a-boat",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "In a Boat",
    "titleRu": "В лодке",
    "year": "1888",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "53.5 × 42.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1501",
      "url": "https://my.tretyakov.ru/app/masterpiece/8438",
      "provenance": [
        "Дар М.К. Морозовой в 1910 (собрание М.А. и М.К. Морозовых).",
        "Gift of Margarita Morozova in 1910, from the Mikhail and Margarita Morozov collection."
      ]
    },
    "show": null,
    "note": [
      "В 1888 году Коровин работал на даче Поленовых в Жуковке. Картина попала в галерею спустя 22 года с даром Маргариты Морозовой.",
      "Korovin worked at the Polenov family’s dacha in Zhukovka in 1888. The painting entered the gallery 22 years later as a gift from Margarita Morozova."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-paris-night",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Paris at Night. Boulevard des Italiens",
    "titleRu": "Париж ночью. Итальянский бульвар",
    "year": "1908",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "65 × 53.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9088",
      "url": "https://my.tretyakov.ru/app/masterpiece/8439",
      "provenance": [
        "Поступило из Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "«Париж утром» и «Париж ночью» поступили в один год. Ночной вид Итальянского бульвара немного ниже и уже утреннего пейзажа.",
      "Paris in the Morning and Paris at Night entered the collection in the same year. The night view of the Boulevard des Italiens is slightly shorter and narrower."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-capucines",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Paris. Boulevard des Capucines",
    "titleRu": "Париж. Бульвар Капуцинок",
    "year": "1911",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "65.2 × 81.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9103",
      "url": "https://my.tretyakov.ru/app/masterpiece/9911",
      "provenance": [
        "Поступило из Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "Из трёх парижских пейзажей Коровина в этой подборке только бульвар Капуцинок написан на горизонтальном холсте.",
      "Of the three Paris views by Korovin in this selection, only the Boulevard des Capucines uses a horizontal canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-paris-morning",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Paris in the Morning",
    "titleRu": "Париж утром",
    "year": "1906",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "73.7 × 60.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9109",
      "url": "https://my.tretyakov.ru/app/masterpiece/10810",
      "provenance": [
        "Поступило из Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "Два года отделяют «Париж утром» от ночного вида Итальянского бульвара. Проверить утренний пейзаж можно по высоте холста 73,7 см.",
      "This view precedes the nocturnal Boulevard des Italiens by two years. The morning canvas measures 73.7 cm in height."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-stranger",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "The Stranger. Illustration for A. Blok’s Poem of the Same Name",
    "titleRu": "Незнакомка. Иллюстрация к одноименному стихотворению А. Блока",
    "year": "1900s",
    "medium": [
      "Бумага на картоне, акварель, графитный карандаш",
      "Watercolour and graphite on paper mounted on card"
    ],
    "size": "18.7 × 18 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Р-306",
      "url": "https://my.tretyakov.ru/app/masterpiece/21125",
      "provenance": [
        "ГТГ, инв. Р-306. Источник поступления в электронной карточке не указан.",
        "Tretyakov Gallery, inventory Р-306. The online entry gives no acquisition source."
      ]
    },
    "show": null,
    "note": [
      "На обороте старого паспарту сын Бакста связал акварель со стихотворением Блока. В названии листа стоит «иллюстрация», хотя автор надписи оставлял этот вопрос открытым.",
      "On the old mount, Bakst’s son linked the watercolour to Blok’s poem. The catalogue calls it an illustration, a question the inscription left open."
    ],
    "checked": "2026-12-15",
    "yearRu": "1900-е"
  },
  {
    "id": "ru-bakst-nose",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "The Nose in Gostiny Dvor",
    "titleRu": "Нос в Гостином дворе",
    "year": "1904",
    "medium": [
      "Бумага, гуашь, акварель",
      "Gouache and watercolour on paper"
    ],
    "size": "32 × 34.1 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5451",
      "url": "https://my.tretyakov.ru/app/masterpiece/20958",
      "provenance": [
        "Поступило из собрания В.О. Гиршмана, Москва, 1917.",
        "From the collection of V. O. Girshman, Moscow, 1917."
      ]
    },
    "show": null,
    "note": [
      "В сцене из гоголевского «Носа» отыщите титульного героя в мундире. Для этого почти квадратного листа Бакст соединил гуашь с акварелью.",
      "Look for the title character in uniform in this scene from Gogol’s The Nose. Bakst combined gouache and watercolour on a nearly square sheet."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-blok",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Portrait of the Poet Alexander Alexandrovich Blok (1880–1921)",
    "titleRu": "Портрет поэта Александра Александровича Блока (1880-1921)",
    "year": "1907",
    "medium": [
      "Бумага, графитный карандаш, гуашь, цветной карандаш",
      "Graphite, gouache and coloured pencil on paper"
    ],
    "size": "38 × 30 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "9641",
      "url": "https://my.tretyakov.ru/app/masterpiece/10449",
      "provenance": [
        "Поступило из Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "Портрет заказал издатель «Золотого руна» Николай Рябушинский. В музейной описи помимо графитного карандаша указаны цветной карандаш и гуашь.",
      "Nikolai Ryabushinsky commissioned the portrait for his journal The Golden Fleece. The catalogue lists coloured pencil and gouache alongside graphite."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-twelve",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "Vanka and Katka. Illustration for A. Blok’s Poem The Twelve",
    "titleRu": "Ванька с Катькой. Иллюстрация к поэме А. Блока «Двенадцать»",
    "year": "1920",
    "medium": [
      "Бумага, кисть, тушь",
      "Brush and ink on paper"
    ],
    "size": "33 × 25.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Р-13021",
      "url": "https://my.tretyakov.ru/app/masterpiece/8950",
      "provenance": [
        "Дар А.К. Ларионовой-Томилиной, 1989.",
        "Gift of A. K. Larionova-Tomilina, 1989."
      ]
    },
    "show": null,
    "note": [
      "Ларионов показал героев поэмы Блока в рисунке кистью и тушью. Год создания совпадает с выходом первого французского перевода «Двенадцати».",
      "Larionov used brush and ink for Blok’s characters. The drawing dates to the year of the first French translation of The Twelve."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-rozanov",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Portrait of the Writer Vasily Vasilyevich Rozanov",
    "titleRu": "Портрет писателя Василия Васильевича Розанова",
    "year": "1901",
    "medium": [
      "Бумага наклеенная на холст, пастель",
      "Pastel on paper mounted on canvas"
    ],
    "size": "106.5 × 70.9 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1562",
      "url": "https://my.tretyakov.ru/app/masterpiece/21362",
      "provenance": [
        "Приобретено Советом галереи у автора, 1902.",
        "Purchased by the gallery council from the artist in 1902."
      ]
    },
    "show": null,
    "note": [
      "Высота пастели превышает метр. Музей отдельно называет основу для рисунка и подложку, на которую наклеили бумагу.",
      "This pastel stands over a metre tall. The catalogue distinguishes the paper bearing the drawing from the canvas underneath."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-princess-mary",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Princess Mary and Grushnitsky at the Spring. Illustration for A Hero of Our Time",
    "titleRu": "Княжна Мэри и Грушницкий у источника. Иллюстрация к роману «Герой нашего времени»",
    "year": "1890–1891",
    "medium": [
      "Бумага, белила, тушь",
      "White pigment and ink on paper"
    ],
    "size": "41.2 × 27.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "10028",
      "url": "https://my.tretyakov.ru/app/masterpiece/10599",
      "provenance": [
        "Поступило от Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "Иллюстрация к роману Лермонтова входит в работу над юбилейным изданием 1891 года. Датировка листа охватывает два года.",
      "Vrubel made the drawing for an 1891 anniversary edition of Lermontov’s works. The catalogue dates the sheet across two years."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-prophet",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Prophet",
    "titleRu": "Пророк",
    "year": "1899",
    "medium": [
      "Бумага, графитный карандаш, кисть, тушь",
      "Graphite, brush and ink on paper"
    ],
    "size": "38.4 × 18.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "10037",
      "url": "https://my.tretyakov.ru/app/masterpiece/10593",
      "provenance": [
        "Поступило от Государственного музейного фонда, 1927.",
        "From the State Museum Fund, 1927."
      ]
    },
    "show": null,
    "note": [
      "Музей связывает этот рисунок с изданием к столетию Пушкина. От других обращений Врубеля к «Пророку» его отличает узкая полоса бумаги шириной 18,3 см.",
      "The museum links this illustration to Pushkin’s centenary edition. The narrow sheet, just 18.3 cm wide, helps distinguish it from Vrubel’s later treatments of the poem."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-faust-flight",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Flight of Faust and Mephistopheles",
    "titleRu": "Полет Фауста и Мефистофеля",
    "year": "1896",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "290 × 240 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "10992",
      "url": "https://my.tretyakov.ru/app/masterpiece/10832",
      "provenance": [
        "Поступило из Государственного музея фарфора, 1929.",
        "From the State Porcelain Museum, 1929."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-krymsky",
      "from": "2021-11-03",
      "to": "2022-03-13",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/mikhail-vrubel/",
      "city": "Moscow",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Михаил Врубель",
      "title": "Mikhail Vrubel",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/31e/ukqjzb5f1xuehlq7rem4ul4llyi9uwj4.pdf#page=17"
    },
    "note": [
      "Буклет ретроспективы на странице 17 называет назначение панно. Оно украшало готический кабинет в особняке Алексея Морозова.",
      "Page 17 of the retrospective booklet identifies the panel’s setting. It decorated the Gothic study in Alexei Morozov’s mansion."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kramskoy-tolstoy",
    "artist": "Ivan Kramskoy",
    "artistRu": "Иван Крамской",
    "title": "Portrait of L. N. Tolstoy",
    "titleRu": "Портрет Л.Н. Толстого",
    "year": "1873",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "98 × 79.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "655",
      "url": "https://my.tretyakov.ru/app/masterpiece/8459",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1874 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1874."
      ]
    },
    "show": null,
    "note": [
      "Крамской одновременно писал в Ясной Поляне два портрета Толстого. Меньший он подарил семье писателя. Холст высотой 98 см купил Третьяков.",
      "Kramskoy painted two portraits of Tolstoy at the same time in Yasnaya Polyana. He gave the smaller one to the writer’s family. Tretyakov bought the 98 cm-high canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-dahl",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Portrait of V. I. Dahl",
    "titleRu": "Портрет В.И. Даля",
    "year": "1872",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "94 × 80.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "390",
      "url": "https://my.tretyakov.ru/app/masterpiece/8444",
      "provenance": [
        "Приобретено П.М. Третьяковым. До 1893.",
        "Purchased by Pavel Tretyakov before 1893."
      ]
    },
    "show": null,
    "note": [
      "Портрет составителя толкового словаря написан в последний год его жизни. Карточка ограничивает время покупки словами «до 1893».",
      "Perov painted the lexicographer in the last year of his life. The catalogue gives only an upper bound for the purchase, before 1893."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-moscow",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "Moscow",
    "titleRu": "Москва",
    "year": "1913",
    "medium": [
      "Холст, масло, цветная фольга",
      "Oil and coloured foil on canvas"
    ],
    "size": "179 × 189 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-865",
      "url": "https://my.tretyakov.ru/app/masterpiece/8425",
      "provenance": [
        "Приобретено у М.А. Лентуловой.",
        "Purchased from M. A. Lentulova."
      ]
    },
    "show": null,
    "note": [
      "Сравните два московских полотна Лентулова 1913 года. В «Москве» среди материалов значится цветная фольга, у «Василия Блаженного» — масло на холсте.",
      "Compare Lentulov’s two Moscow paintings of 1913. The catalogue lists coloured foil in Moscow and oil on canvas in St Basil’s Cathedral."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-st-basil",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "St Basil’s Cathedral",
    "titleRu": "Василий Блаженный",
    "year": "1913",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "170.5 × 163.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "25461",
      "url": "https://my.tretyakov.ru/app/masterpiece/11078",
      "provenance": [
        "Галерея купила картину у художника в 1933 году.",
        "The gallery purchased the painting from the artist in 1933."
      ]
    },
    "show": null,
    "note": [
      "На почти квадратном холсте уместился целый собор. Из двух московских панно Лентулова за 1913 год у этого высота превышает ширину.",
      "The cathedral fills a nearly square canvas. Of Lentulov’s two Moscow panels from 1913 here, only this one is taller than it is wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-grand-peintre",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "Self-Portrait. Le Grand Peintre",
    "titleRu": "Автопортрет. «Le Grand Peintre»",
    "year": "1915",
    "medium": [
      "Холст, бумажные наклейки, масло",
      "Paper cut-outs and oil on canvas"
    ],
    "size": "142 × 104 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "21984",
      "url": "https://my.tretyakov.ru/app/masterpiece/10929",
      "provenance": [
        "Галерея купила картину у художника в 1934 году.",
        "The gallery purchased the painting from the artist in 1934."
      ]
    },
    "show": null,
    "note": [
      "В автопортрете 1915 года Лентулов наклеивал бумагу прямо на холст. В том же году в панно «Звон» он использовал тиснёную фольгу.",
      "Lentulov pasted paper onto the canvas of his 1915 self-portrait. In the same year he used embossed foil in his panel The Peal."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-bell-tower",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "The Peal. Ivan the Great Bell Tower",
    "titleRu": "Звон. Колокольня Ивана Великого",
    "year": "1915",
    "medium": [
      "Холст, масло, бронзовая краска, наклейки из тисненой фольги на бумаге",
      "Oil, bronze paint and embossed paper-backed foil on canvas"
    ],
    "size": "211 × 230.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-687",
      "url": "https://my.tretyakov.ru/app/masterpiece/119548",
      "provenance": [
        "Приобретено у М.А. Лентуловой, дочери художника, 1968.",
        "Purchased from the artist’s daughter M. A. Lentulova in 1968."
      ]
    },
    "show": null,
    "note": [
      "Поищите, где на колокольне блестит металл. В описи рядом с маслом стоят бронзовая краска и наклейки из тиснёной фольги на бумаге.",
      "Look for the metallic glints on the bell tower. The inventory lists bronze paint and pieces of paper-backed embossed foil alongside oil."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-cathedral",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "Cathedral of Christ the Saviour",
    "titleRu": "Храм Христа Спасителя",
    "year": "Late 1910s",
    "medium": [
      "Бумага, прессованный уголь, цветные карандаши",
      "Compressed charcoal and coloured pencils on paper"
    ],
    "size": "52.3 × 34.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "13083",
      "url": "https://my.tretyakov.ru/app/masterpiece/21371",
      "provenance": [
        "Поступило из Музея живописной культуры, 1929.",
        "From the Museum of Painterly Culture, 1929."
      ]
    },
    "show": null,
    "note": [
      "На листе сохранился образ собора по проекту Константина Тона. Музей относит рисунок к концу 1910-х годов без уточнения года.",
      "The drawing records the cathedral designed by Konstantin Thon. The museum places the sheet in the late 1910s without assigning a single year."
    ],
    "checked": "2026-12-15",
    "yearRu": "Конец 1910-х"
  },
  {
    "id": "ru-lentulov-tverskoy",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "Tverskoy Boulevard",
    "titleRu": "Тверской бульвар",
    "year": "1917",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "229 × 212.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-864",
      "url": "https://my.tretyakov.ru/app/masterpiece/16778",
      "provenance": [
        "Поступило от Всесоюзного производственно-художественного комбината, 1977.",
        "From the All-Union Art Production Combine, 1977."
      ]
    },
    "show": null,
    "note": [
      "Поищите тёмный силуэт памятника Пушкину перед освещённым храмом. В описании галерея уточняет место действия, добавляя к названию Страстной монастырь.",
      "Look for the dark silhouette of the Pushkin monument against the illuminated church. The museum text expands the title to identify the Strastnoy Monastery."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lentulov-nizhny",
    "artist": "Aristarkh Lentulov",
    "artistRu": "Аристарх Лентулов",
    "title": "Nizhny Novgorod",
    "titleRu": "Нижний Новгород",
    "year": "1915",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "123 × 142 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "8625",
      "url": "https://my.tretyakov.ru/app/masterpiece/17730",
      "provenance": [
        "Поступило из 7-го Пролетарского музея им. А.В. Луначарского Бауманского района Москвы.",
        "From the Seventh Proletarian Museum named after A. V. Lunacharsky in Moscow’s Bauman district."
      ]
    },
    "show": null,
    "note": [
      "Название указывает на город, изображённый на холсте. Источник поступления ведёт в другой город — к Пролетарскому музею Бауманского района Москвы.",
      "The title names the city in the painting. Its provenance leads to a different city, to the Proletarian Museum in Moscow’s Bauman district."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lissitzky-nikitsky-gate",
    "artist": "El Lissitzky",
    "artistRu": "Эль Лисицкий",
    "title": "Skyscraper at Nikitsky Gate. View from Nikitsky Boulevard",
    "titleRu": "Небоскреб у Никитских ворот. Вид с Никитского бульвара",
    "year": "1925",
    "medium": [
      "Бумага, акварель, графитный карандаш, уголь, цветные карандаши",
      "Watercolour, graphite, charcoal and coloured pencils on paper"
    ],
    "size": "21.4 × 27 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "РС-1923",
      "url": "https://my.tretyakov.ru/app/masterpiece/11161",
      "provenance": [
        "Приобретено у С.Х. Лисицкой-Кюпперс, вдовы художника, через Дирекцию художественных выставок и панорам, 1959.",
        "Purchased from the artist’s widow Sophie Lissitzky-Küppers via the Directorate of Art Exhibitions and Panoramas, 1959."
      ]
    },
    "show": null,
    "note": [
      "Лисицкий задумал восемь зданий над перекрёстками Бульварного кольца. По этому проекту можно изучать замысел архитектора, но не восстанавливать вид построенной Москвы.",
      "Lissitzky proposed eight buildings over junctions on Moscow’s Boulevard Ring. The drawing documents his proposal and cannot establish how the city actually looked."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-moscow-view",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "View of Moscow",
    "titleRu": "Вид Москвы",
    "year": "1908",
    "medium": [
      "Холст на картоне, масло",
      "Oil on canvas mounted on card"
    ],
    "size": "20.2 × 27.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "22612",
      "url": "https://my.tretyakov.ru/app/masterpiece/10854",
      "provenance": [
        "Дар В.А. Никольского, 1936.",
        "Gift of V. A. Nikolsky, 1936."
      ]
    },
    "show": null,
    "note": [
      "В этюде из окна соседние крыши сливаются под снегом. Вся панорама занимает меньше 28 см в ширину.",
      "Snow draws neighbouring rooftops together in this study from a window. The whole view measures less than 28 cm across."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-tavern",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "A Moscow Tavern",
    "titleRu": "Московский трактир",
    "year": "1916",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "99 × 128.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "25452",
      "url": "https://my.tretyakov.ru/app/masterpiece/8470",
      "provenance": [
        "Приобретено у И.Ф. Федосеева, 1930.",
        "Purchased from I. F. Fedoseev in 1930."
      ]
    },
    "show": null,
    "note": [
      "В синих одеждах сидят извозчики. Присмотритесь, кто из них пьёт чай из блюдца, а кто читает газету.",
      "The men in blue are cab drivers. See who is drinking tea from a saucer and who is reading a newspaper."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-february",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "27 February 1917",
    "titleRu": "27 февраля 1917 года",
    "year": "1917",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "90 × 72 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "ЖС-136",
      "url": "https://my.tretyakov.ru/app/masterpiece/8890",
      "provenance": [
        "Поступило от Дирекции художественных выставок и панорам, 1960.",
        "From the Directorate of Art Exhibitions and Panoramas, 1960."
      ]
    },
    "show": null,
    "note": [
      "Кустодиев наблюдал за улицей Петрограда из окна. Картина и акварельный эскиз поступили в одном году, но только высота холста достигает 90 см.",
      "Kustodiev watched Petrograd’s streets from a window. The painting and watercolour sketch arrived in the same year. Only the canvas reaches 90 cm in height."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-february-study",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "27 February 1917. Sketch for the Painting of the Same Name",
    "titleRu": "27 февраля 1917 года. Эскиз к одноименной картине",
    "year": "1917",
    "medium": [
      "Бумага, акварель",
      "Watercolour on paper"
    ],
    "size": "33.8 × 25.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "РС-1312",
      "url": "https://my.tretyakov.ru/app/masterpiece/9058",
      "provenance": [
        "Поступило от Дирекции художественных выставок и панорам, 1960.",
        "From the Directorate of Art Exhibitions and Panoramas, 1960."
      ]
    },
    "show": null,
    "note": [
      "Слева отыщите знаменосца, идущего навстречу зрителю. У акварельного эскиза и полотна совпадают автор, сюжет и год. Различить их помогают размеры и основа.",
      "Find the standard bearer approaching from the left. The watercolour and canvas share an artist, subject and date. Their dimensions and supports set them apart."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-bolshevik",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "The Bolshevik",
    "titleRu": "Большевик",
    "year": "1920",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "101 × 140.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "ЖС-27",
      "url": "https://my.tretyakov.ru/app/masterpiece/8891",
      "provenance": [
        "Поступило из Центрального музея Советской армии, 1954.",
        "From the Central Museum of the Soviet Army, 1954."
      ]
    },
    "show": null,
    "note": [
      "Галерея называет первый показ на IV выставке АХРР в 1923 году. В карточке есть год, но нет точных дат открытия и закрытия.",
      "The catalogue places the first display at the fourth exhibition of the Association of Artists of Revolutionary Russia in 1923. It gives no opening or closing dates."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-petrov-vodkin-petrograd",
    "artist": "Kuzma Petrov-Vodkin",
    "artistRu": "Кузьма Петров-Водкин",
    "title": "1918 in Petrograd (The Petrograd Madonna)",
    "titleRu": "1918 год в Петрограде («Петроградская мадонна»)",
    "year": "1920",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "73 × 92 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "4404",
      "url": "https://my.tretyakov.ru/app/masterpiece/8846",
      "provenance": [
        "Галерея купила картину у художника в 1920 году.",
        "The gallery purchased the painting from the artist in 1920."
      ]
    },
    "show": null,
    "note": [
      "За спиной женщины с ребёнком найдите декреты на стенах и разбитые окна. 1918 год относится к сюжету, 1920-й — к созданию картины.",
      "Look beyond the woman and child for decrees on walls and broken windows. The scene is set in 1918. Petrov-Vodkin painted it in 1920."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-petrov-vodkin-housewarming",
    "artist": "Kuzma Petrov-Vodkin",
    "artistRu": "Кузьма Петров-Водкин",
    "title": "Housewarming (Workers’ Petrograd)",
    "titleRu": "Новоселье (Рабочий Петроград)",
    "year": "1937",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "205 × 298 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "27753",
      "url": "https://my.tretyakov.ru/app/masterpiece/8847",
      "provenance": [
        "Поступило от Дирекции художественных выставок и панорам, 1950.",
        "From the Directorate of Art Exhibitions and Panoramas, 1950."
      ]
    },
    "show": null,
    "note": [
      "В названии снова появляется Петроград. Ширина «Новоселья» почти три метра, у «Петроградской мадонны» — меньше одного.",
      "Petrograd appears again in the title. Housewarming spans nearly three metres, while The Petrograd Madonna measures less than one metre across."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-smolensky",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Winter Day. Smolensky Boulevard",
    "titleRu": "Зимний день. Смоленский бульвар",
    "year": "c. 1916",
    "medium": [
      "Холст на картоне, масло",
      "Oil on canvas mounted on card"
    ],
    "size": "26.8 × 33 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-1267",
      "url": "https://my.tretyakov.ru/app/masterpiece/11025",
      "provenance": [
        "Дар Г.Д. Костаки, 1977.",
        "Gift of George Costakis, 1977."
      ]
    },
    "show": null,
    "note": [
      "На полотне шириной 33 см Кандинский вернулся к московскому пейзажу. Слово «около» в музейной датировке сохраняет неопределённость.",
      "Kandinsky returned to a Moscow view on a canvas only 33 cm wide. The museum qualifies the date as approximate."
    ],
    "checked": "2026-12-15",
    "yearRu": "около 1916"
  },
  {
    "id": "ru-polenov-early-snow",
    "artist": "Vasily Polenov",
    "artistRu": "Василий Поленов",
    "title": "Early Snow",
    "titleRu": "Ранний снег",
    "year": "1891",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "46.5 × 85 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Ж-1217",
      "url": "https://my.tretyakov.ru/app/masterpiece/8430",
      "provenance": [
        "Дар Г.П. Белякова, 1989.",
        "Gift of G. P. Belyakov, 1989."
      ]
    },
    "show": null,
    "note": [
      "В Третьяковке находится авторское повторение для врача Алексея Лангового. Упоминание передвижной выставки 1891 года в статье относится к основной картине.",
      "The gallery holds Polenov’s own repetition for the physician Alexei Langovoy. The entry’s reference to the 1891 travelling exhibition concerns the original painting."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vasnetsov-bogatyrs",
    "artist": "Viktor Vasnetsov",
    "artistRu": "Виктор Васнецов",
    "title": "Bogatyrs",
    "titleRu": "Богатыри",
    "year": "1881–1898",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "295.3 × 446 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1019",
      "url": "https://my.tretyakov.ru/app/masterpiece/8392",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1898 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1898."
      ]
    },
    "show": null,
    "note": [
      "От первого карандашного наброска 1871 года до покупки Третьяковым прошло 27 лет. Само полотно музей датирует 1881–1898 годами.",
      "Twenty-seven years separate the first pencil sketch in 1871 from Tretyakov’s purchase. The museum dates the canvas itself to 1881–98."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vasnetsov-alyonushka",
    "artist": "Viktor Vasnetsov",
    "artistRu": "Виктор Васнецов",
    "title": "Alyonushka",
    "titleRu": "Алёнушка",
    "year": "1881",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "178 × 121 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1010",
      "url": "https://my.tretyakov.ru/app/masterpiece/8402",
      "provenance": [
        "Приобретено Советом Третьяковской галереи у В.В. фон Мекка, 1900.",
        "Purchased by the gallery council from V. V. von Meck in 1900."
      ]
    },
    "show": null,
    "note": [
      "В 1881 году «Алёнушку» показывали сначала в Петербурге, затем в Москве. Музей называет девятую выставку передвижников, но не указывает даты для каждого города.",
      "In 1881 Alyonushka was shown in St Petersburg and then Moscow. The gallery identifies the ninth Wanderers exhibition without listing dates for each city."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kramskoy-unknown",
    "artist": "Ivan Kramskoy",
    "artistRu": "Иван Крамской",
    "title": "An Unknown Woman",
    "titleRu": "Неизвестная",
    "year": "1883",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "76.1 × 102.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5893",
      "url": "https://my.tretyakov.ru/app/masterpiece/8396",
      "provenance": [
        "Поступило от Народного комиссариата иностранных дел (ранее собрание П.И. и В.А. Харитоненко), 1925.",
        "From the People’s Commissariat for Foreign Affairs in 1925, formerly in the P. I. and V. A. Kharitonenko collection."
      ]
    },
    "show": null,
    "note": [
      "Имя модели остаётся открытым вопросом. Галерея упоминает выставку передвижников в Петербурге в 1883 году без точных дат показа.",
      "The sitter’s identity remains open. The gallery mentions the 1883 Wanderers exhibition in St Petersburg without giving exact display dates."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-shishkin-sunlit-pines",
    "artist": "Ivan Shishkin",
    "artistRu": "Иван Шишкин",
    "title": "Sunlit Pines",
    "titleRu": "Сосны, освещенные солнцем",
    "year": "1886",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "98.3 × 71.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "840",
      "url": "https://my.tretyakov.ru/app/masterpiece/8409",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1886 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1886."
      ]
    },
    "show": null,
    "note": [
      "Шишкин считал «Сосны» этюдом, хотя высота холста приближается к метру. В названии музей оставил только мотив.",
      "Shishkin considered Sunlit Pines a study, even though the canvas stands nearly a metre tall. The museum title simply names the subject."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-improvisation-seven",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Improvisation 7",
    "titleRu": "Импровизация 7",
    "year": "1910",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "131 × 97 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "10977",
      "url": "https://my.tretyakov.ru/app/masterpiece/8411",
      "provenance": [
        "Поступило из Музея живописной культуры, 1929.",
        "From the Museum of Painterly Culture, 1929."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "На Кадашёвской набережной в подписях стоит «Импровизация 7» 1910 года. На Крымском Валу — «Композиция VII» 1913 года. Одного номера для сверки мало.",
      "The Kadashevskaya Embankment list names Improvisation 7 from 1910. Krymsky Val lists Composition VII from 1913. The number alone cannot identify the work."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-streltsy",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "Morning of the Streltsy Execution",
    "titleRu": "Утро стрелецкой казни",
    "year": "1881",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "223 × 383.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "775",
      "url": "https://my.tretyakov.ru/app/masterpiece/8414",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1881 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1881."
      ]
    },
    "show": null,
    "note": [
      "У картины две хронологии. Сцена связана со стрелецким бунтом 1698 года, а само полотно Третьяков купил у Сурикова в 1881 году.",
      "The canvas brings two chronologies together. The scene refers to the Streltsy revolt of 1698. Tretyakov bought the painting from Surikov in 1881."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-golden-autumn",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Golden Autumn",
    "titleRu": "Золотая осень",
    "year": "1895",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "83.6 × 127.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1490",
      "url": "https://my.tretyakov.ru/app/masterpiece/8416",
      "provenance": [
        "Дар П.М. Третьякова, 1896.",
        "Gift of Pavel Tretyakov, 1896."
      ]
    },
    "show": null,
    "note": [
      "Проследите, как цвет листвы меняется рядом с синей полосой реки. Пейзаж 1895 года поступил в дар от Третьякова в 1896-м.",
      "Follow the colour of the leaves beside the blue ribbon of river. Tretyakov donated the landscape a year after Levitan painted it."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-lilac-tretyakov",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Lilac",
    "titleRu": "Сирень",
    "year": "1900",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "161.5 × 179.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "11054",
      "url": "https://my.tretyakov.ru/app/masterpiece/8417",
      "provenance": [
        "Поступило из Музея иконописи и живописи имени И.С. Остроухова, 1929.",
        "From the I. S. Ostroukhov Museum of Icon Painting and Painting, 1929."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-krymsky",
      "from": "2021-11-03",
      "to": "2022-03-13",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/mikhail-vrubel/",
      "city": "Moscow",
      "venue": "New Tretyakov Gallery",
      "titleRu": "Михаил Врубель",
      "title": "Mikhail Vrubel",
      "extraUrl": "https://www.tretyakovgallery.ru/upload/iblock/31e/ukqjzb5f1xuehlq7rem4ul4llyi9uwj4.pdf#page=9"
    },
    "note": [
      "На странице 9 буклета ретроспективы указаны «Сирень», 1900 год, холст, масло и собрание Третьяковской галереи. Сверьте эти четыре признака с описью.",
      "Page 9 of the retrospective booklet lists Lilac, 1900, oil on canvas, Tretyakov Gallery. Check all four details against the catalogue."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kuindzhi-birch-grove",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "Birch Grove",
    "titleRu": "Березовая роща",
    "year": "1879",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "97 × 181 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "882",
      "url": "https://my.tretyakov.ru/app/masterpiece/8418",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1879 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1879."
      ]
    },
    "show": null,
    "note": [
      "У Левитана в собрании тоже есть «Березовая роща». Полотно Куинджи написано на десять лет раньше и шире на 130 см.",
      "Levitan’s Birch Grove is also in the collection. Kuindzhi’s canvas predates it by ten years and measures 130 cm more across."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-bells",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Evening Bells",
    "titleRu": "Вечерний звон",
    "year": "1892",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "87.5 × 109 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5663",
      "url": "https://my.tretyakov.ru/app/masterpiece/8422",
      "provenance": [
        "Поступило из собрания З.В. Ратьковой-Рожновой, 1918.",
        "From the collection of Z. V. Ratkova-Rozhnova, 1918."
      ]
    },
    "show": null,
    "note": [
      "Музей упоминает Всемирную выставку в Чикаго в 1893 году. Точные даты показа холста там в карточке отсутствуют.",
      "The museum records the World’s Columbian Exposition in Chicago in 1893. The entry gives no exact dates for the canvas’s display there."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kuindzhi-after-rain",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "After Rain",
    "titleRu": "После дождя",
    "year": "1879",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "105 × 161 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "883",
      "url": "https://my.tretyakov.ru/app/masterpiece/8426",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1879 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1879."
      ]
    },
    "show": null,
    "note": [
      "Музей называет «После дождя» и «Березовую рощу» одновременными работами. В описи они стоят рядом под номерами 883 и 882.",
      "The catalogue says Kuindzhi worked on After Rain and Birch Grove concurrently. Their inventory numbers, 883 and 882, are consecutive."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-tea-at-mytishchi",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Tea Drinking in Mytishchi near Moscow",
    "titleRu": "Чаепитие в Мытищах, близ Москвы",
    "year": "1862",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "43.5 × 47.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5249",
      "url": "https://my.tretyakov.ru/app/masterpiece/10887",
      "provenance": [
        "Поступило из Румянцевского музея (собрание К.Т. Солдатенкова), 1925.",
        "From the Rumyantsev Museum, Kozma Soldatyonkov collection, 1925."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "from": "2026-06-25",
      "to": "2027-03-21",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/vybor-kollektsionerov-k-170-letiyu-so-dnya-osnovaniya-tretyakovskoy-galerei/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Lavrushinsky Lane",
      "titleRu": "Выбор коллекционеров. К 170-летию со дня основания Третьяковской галереи",
      "title": "Collectors’ Choices. The Tretyakov Gallery at 170"
    },
    "note": [
      "В подборке «Выбор коллекционеров» ищите самовар в центре стола. Автор, композиция и дата 1862 совпадают с карточкой из собрания Козьмы Солдатёнкова.",
      "Look for the samovar at the centre of the table on the Collectors’ Choices page. Artist, composition and date match the 1862 canvas from Kozma Soldatyonkov’s collection."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-lady-by-pond",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Lady by a Pond",
    "titleRu": "Дама у пруда",
    "year": "1896",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "89.5 × 71.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5665",
      "url": "https://my.tretyakov.ru/app/masterpiece/20439",
      "provenance": [
        "Поступило в 1918 году из собрания З.В. Ратьковой-Рожновой.",
        "From the collection of Z. V. Ratkova-Rozhnova, 1918."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "Узнать работу в подборке на Кадашёвской набережной помогают розовое платье, отражение и светлая стена за прудом. На обоих документах стоит 1896 год.",
      "The pink dress, reflections and pale wall across the pond identify the painting on the Kadashevskaya Embankment page. Both records give 1896."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-tropinin-lacemaker",
    "artist": "Vasily Tropinin",
    "artistRu": "Василий Тропинин",
    "title": "The Lacemaker",
    "titleRu": "Кружевница",
    "year": "1823",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "75.5 × 59.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5165",
      "url": "https://my.tretyakov.ru/app/masterpiece/8699",
      "provenance": [
        "Поступило из Московского Публичного и Румянцевского музея (собрание Ф.И. Прянишникова), 1925.",
        "From the Moscow Public and Rumyantsev Museum, F. I. Pryanishnikov collection, 1925."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "Сверьте две репродукции по ножницам у левого края стола. В обоих документах указан 1823 год.",
      "Compare the scissors near the left edge of the table in the two images. Both records give the year 1823."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-ivanov-branch",
    "artist": "Alexander Ivanov",
    "artistRu": "Александр Иванов",
    "title": "Branch",
    "titleRu": "Ветка",
    "year": "Late 1840s – early 1850s",
    "medium": [
      "Бумага на холсте, масло",
      "Oil on paper mounted on canvas"
    ],
    "size": "47.5 × 63.7 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "2588",
      "url": "https://my.tretyakov.ru/app/masterpiece/8656",
      "provenance": [
        "Приобретено П.М. Третьяковым. До 1880.",
        "Purchased by Pavel Tretyakov before 1880."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "Ветка уходит слева вниз через линию горизонта. Подпись к выставке сохраняет тот же широкий интервал дат, что и музейная опись.",
      "The branch slopes down from the left across the horizon. The exhibition caption preserves the same broad date range as the museum catalogue."
    ],
    "checked": "2026-12-15",
    "yearRu": "Конец 1840-х – начало 1850-х"
  },
  {
    "id": "ru-lebedev-ariccia-rome",
    "artist": "Mikhail Lebedev",
    "artistRu": "Михаил Лебедев",
    "title": "Ariccia near Rome",
    "titleRu": "Аричча близ Рима",
    "year": "1835–1836",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "54.2 × 44 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "Ж-724",
      "url": "https://my.tretyakov.ru/app/masterpiece/20435",
      "provenance": [
        "Поступило из Госфонда, 1973.",
        "From the State Fund, 1973."
      ]
    },
    "show": {
      "venueId": "msk-tretyakov-kadashi",
      "from": "2026-11-18",
      "to": "2027-05-16",
      "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
      "city": "Moscow",
      "venue": "Tretyakov Gallery, Kadashevskaya Embankment",
      "titleRu": "Стили и направления. От иконы до символизма",
      "title": "Styles and Movements. From Icons to Symbolism"
    },
    "note": [
      "В выставочной подборке найдите красное платье под дубом. Представлен вертикальный холст 1835–1836 годов. В собрании есть и горизонтальный рисунок «Аричча».",
      "Look for the red dress beneath the oak in the exhibition images. The work shown is the upright canvas of 1835–36. The collection also holds a horizontal drawing of Ariccia."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-lebedev-ariccia-drawing",
    "artist": "Mikhail Lebedev",
    "artistRu": "Михаил Лебедев",
    "title": "Ariccia",
    "titleRu": "Аричча",
    "year": "1835",
    "medium": [
      "Бумага, белила, графитный карандаш",
      "White pigment and graphite on paper"
    ],
    "size": "21 × 28.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "11814",
      "url": "https://my.tretyakov.ru/app/masterpiece/11394",
      "provenance": [
        "Поступило из Музея иконописи и живописи имени И.С. Остроухова, 1929.",
        "From the I. S. Ostroukhov Museum of Icon Painting and Painting, 1929."
      ],
      "extraUrl": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/"
    },
    "show": null,
    "note": [
      "Рисунок — вариант композиции «Аричча близ Рима». На странице выставки виден вертикальный холст, у этого листа ширина превышает высоту.",
      "This drawing is a variation on Ariccia near Rome. The exhibition page shows the upright canvas. The sheet here is wider than it is tall."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-borisov-musatov-ghosts",
    "artist": "Viktor Borisov-Musatov",
    "artistRu": "Виктор Борисов-Мусатов",
    "title": "Ghosts",
    "titleRu": "Призраки",
    "year": "1903",
    "medium": [
      "Холст, пастель, темпера",
      "Pastel and tempera on canvas"
    ],
    "size": "117 × 144.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "3720",
      "url": "https://my.tretyakov.ru/app/masterpiece/8431",
      "provenance": [
        "Приобретено Советом Третьяковской галереи у Е.В. Борисовой-Мусатовой, 1905.",
        "Purchased by the gallery council from E. V. Borisova-Musatova in 1905."
      ]
    },
    "show": null,
    "note": [
      "Музей называет место создания картины — усадьбу Зубриловка. На холсте художник соединил пастель и темперу.",
      "The catalogue locates the painting’s creation at the Zubrilovka estate. The artist combined pastel with tempera on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vasnetsov-princesses",
    "artist": "Viktor Vasnetsov",
    "artistRu": "Виктор Васнецов",
    "title": "Three Princesses of the Underworld",
    "titleRu": "Три царевны подземного царства",
    "year": "1879–1881",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "152.7 × 165.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1014",
      "url": "https://my.tretyakov.ru/app/masterpiece/8432",
      "provenance": [
        "Дар М.К. Морозовой, ранее собрание М.К. Морозовой (1903–1910), М.А. Морозова, 1910.",
        "Gift of Margarita Morozova in 1910, formerly in her collection (1903–10) and Mikhail Morozov’s."
      ]
    },
    "show": null,
    "note": [
      "Вместе с «В лодке» Коровина эти царевны попали в галерею благодаря Маргарите Морозовой. Год дара в обеих описях — 1910.",
      "Like Korovin’s In a Boat, these princesses entered the gallery through Margarita Morozova. Both catalogue entries date the gift to 1910."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kramskoy-moonlit-night",
    "artist": "Ivan Kramskoy",
    "artistRu": "Иван Крамской",
    "title": "Moonlit Night",
    "titleRu": "Лунная ночь",
    "year": "1880",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "178.8 × 135.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "676",
      "url": "https://my.tretyakov.ru/app/masterpiece/8434",
      "provenance": [
        "Поступило по завещанию С.М. Третьякова, 1892.",
        "Bequest of Sergei Tretyakov, 1892."
      ]
    },
    "show": null,
    "note": [
      "В строке поступления указан Сергей Михайлович Третьяков. Сравните её с записями о покупках его брата Павла у того же художника.",
      "The acquisition record names Sergei Mikhailovich Tretyakov. Compare it with purchases his brother Pavel made from the same artist."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kramskoy-tretyakov",
    "artist": "Ivan Kramskoy",
    "artistRu": "Иван Крамской",
    "title": "Portrait of P. M. Tretyakov",
    "titleRu": "Портрет П.М. Третьякова",
    "year": "1876",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "59.5 × 49 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "663",
      "url": "https://my.tretyakov.ru/app/masterpiece/8440",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1876 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1876."
      ]
    },
    "show": null,
    "note": [
      "Кто изображён и кто купил картину? Обе строки ведут к Павлу Третьякову. В 1876 году коллекционер приобрёл свой портрет у Крамского.",
      "Who sat for the portrait, and who bought it? Both answers lead to Pavel Tretyakov. He purchased his own likeness from Kramskoy in 1876."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-nesterov-bartholomew",
    "artist": "Mikhail Nesterov",
    "artistRu": "Михаил Нестеров",
    "title": "The Vision of the Youth Bartholomew",
    "titleRu": "Видение отроку Варфоломею",
    "year": "1889–1890",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "161 × 214 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1548",
      "url": "https://my.tretyakov.ru/app/masterpiece/8447",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1890 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1890."
      ]
    },
    "show": null,
    "note": [
      "Датировка охватывает 1889 и 1890 годы. В последнем из них Третьяков уже приобрёл холст шириной 214 см у Нестерова.",
      "The date spans 1889 and 1890. By the latter year Tretyakov had bought the 214 cm-wide canvas from Nesterov."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kramskoy-christ",
    "artist": "Ivan Kramskoy",
    "artistRu": "Иван Крамской",
    "title": "Christ in the Wilderness",
    "titleRu": "Христос в пустыне",
    "year": "1872",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "184 × 214 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "651",
      "url": "https://my.tretyakov.ru/app/masterpiece/8448",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1872 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1872."
      ]
    },
    "show": null,
    "note": [
      "По ширине полотно в точности совпадает с «Видением отроку Варфоломею» Нестерова. По высоте «Христос» превосходит его на 23 см.",
      "The width matches Nesterov’s Vision of the Youth Bartholomew exactly. Kramskoy’s canvas stands 23 cm taller."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vasnetsov-sirin-alkonost",
    "artist": "Viktor Vasnetsov",
    "artistRu": "Виктор Васнецов",
    "title": "Sirin and Alkonost. A Song of Joy and Sorrow",
    "titleRu": "Сирин и Алконост. Песнь радости и печали",
    "year": "1896",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "133 × 250 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1017",
      "url": "https://my.tretyakov.ru/app/masterpiece/8450",
      "provenance": [
        "Дар великой княгини Елизаветы Фёдоровны и великой княгини Марии Павловны младшей, 1908.",
        "Gift of Grand Duchesses Elizabeth Feodorovna and Maria Pavlovna the Younger, 1908."
      ]
    },
    "show": null,
    "note": [
      "Вместе со «Снегурочкой» эту картину музей связывает с выставкой Васнецова 1899 года в Академии художеств. В описи нет точных дат показа.",
      "The museum links this canvas and The Snow Maiden to Vasnetsov’s 1899 exhibition at the Academy of Arts. The entry gives no exact display dates."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-morozova",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "Boyarynya Morozova",
    "titleRu": "Боярыня Морозова",
    "year": "1887",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "304 × 587.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "781",
      "url": "https://my.tretyakov.ru/app/masterpiece/8452",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1887 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1887."
      ]
    },
    "show": null,
    "note": [
      "Полная композиция занимает почти шесть метров по горизонтали. В этюде «Боярыня Морозова в санях» тот же жест руки помещается на холсте шириной чуть больше метра.",
      "The complete composition stretches almost six metres across. The study Boyarynya Morozova in a Sleigh frames the same raised hand on a canvas just over a metre wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-surikov-morozova-sleigh",
    "artist": "Vasily Surikov",
    "artistRu": "Василий Суриков",
    "title": "Boyarynya Morozova in a Sleigh",
    "titleRu": "Боярыня Морозова в санях",
    "year": "1884–1887",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "76.2 × 103 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "11179",
      "url": "https://my.tretyakov.ru/app/masterpiece/10925",
      "provenance": [
        "Поступило из Музея иконописи и живописи имени И.С. Остроухова, 1929.",
        "From the I. S. Ostroukhov Museum of Icon Painting and Painting, 1929."
      ]
    },
    "show": null,
    "note": [
      "Проверьте, как художник сближает лица Морозовой и возницы. Этот этюд к большой картине имеет собственный инвентарный номер 11179.",
      "Look at how Surikov brings Morozova’s face close to the driver’s. The study for the larger painting has its own inventory number, 11179."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-governess",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "A Governess Arrives at a Merchant’s House",
    "titleRu": "Приезд гувернантки в купеческий дом",
    "year": "1866",
    "medium": [
      "Дерево, масло",
      "Oil on wood"
    ],
    "size": "44 × 53.3 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "362",
      "url": "https://my.tretyakov.ru/app/masterpiece/8462",
      "provenance": [
        "Приобретено П.М. Третьяковым у М.И. Барановой, 1884.",
        "Purchased by Pavel Tretyakov from M. I. Baranova in 1884."
      ]
    },
    "show": null,
    "note": [
      "Год совпадает с «Тройкой» Перова. Для маленькой картины с гувернанткой художник выбрал дерево, для «Тройки» — холст.",
      "This work shares its date with Perov’s Troika. He chose a wooden panel for the small scene with the governess and canvas for Troika."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-yaroshenko-life",
    "artist": "Nikolai Yaroshenko",
    "artistRu": "Николай Ярошенко",
    "title": "Life Is Everywhere",
    "titleRu": "Всюду жизнь",
    "year": "1888",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "213.7 × 107.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "701",
      "url": "https://my.tretyakov.ru/app/masterpiece/8466",
      "provenance": [
        "Павел Третьяков купил картину у художника в 1888 году.",
        "Pavel Tretyakov purchased the painting from the artist in 1888."
      ]
    },
    "show": null,
    "note": [
      "В 1888 году на передвижной выставке картину повесили на торцевой стене длинного зала. Музей описывает размещение, но не указывает точных дат показа.",
      "At a travelling exhibition in 1888 the painting hung at the end of a long gallery. The museum describes its placement without giving exact dates."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-lady-blue",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Lady in Blue",
    "titleRu": "Дама в голубом",
    "year": "1897–1900",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "103 × 103 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "1574",
      "url": "https://my.tretyakov.ru/app/masterpiece/8469",
      "provenance": [
        "Приобретено Советом Третьяковской галереи у автора, 1903.",
        "Purchased by the gallery council from the artist in 1903."
      ]
    },
    "show": null,
    "note": [
      "Моделью Сомову служила художница Елизавета Мартынова. Её портрет легко отличить от «Дамы у пруда» по квадратному холсту со стороной 103 см.",
      "The artist Elizaveta Martynova sat for Somov. The square canvas measuring 103 cm on each side distinguishes her portrait from Lady by a Pond."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-birch-grove",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Birch Grove",
    "titleRu": "Березовая роща",
    "year": "1889",
    "medium": [
      "Бумага на холсте, масло",
      "Oil on paper mounted on canvas"
    ],
    "size": "30 × 51 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "15511",
      "url": "https://my.tretyakov.ru/app/masterpiece/8490",
      "provenance": [
        "Приобретено у А.П. Лангового, 1935.",
        "Purchased from A. P. Langovoy in 1935."
      ]
    },
    "show": null,
    "note": [
      "У Левитана роща написана на бумаге, наклеенной на холст. Одноимённый пейзаж Куинджи занимает по ширине больше трёх таких листов.",
      "Levitan painted on paper mounted on canvas. Kuindzhi’s landscape of the same name extends across more than three such sheets."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-spring-flood",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Spring Flood",
    "titleRu": "Весна – большая вода",
    "year": "1897",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "65 × 57.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-lavrushinsky",
      "inventory": "5295",
      "url": "https://my.tretyakov.ru/app/masterpiece/10836",
      "provenance": [
        "Поступило из Румянцевского музея (собрание К.Т. Солдатенкова), 1925.",
        "From the Rumyantsev Museum, Kozma Soldatyonkov collection, 1925."
      ]
    },
    "show": null,
    "note": [
      "В этом пейзаже Левитан развернул холст вертикально. Для «Золотой осени» двумя годами ранее он выбрал горизонтальный формат.",
      "Levitan turned the canvas upright for this landscape. Two years earlier he used a horizontal format for Golden Autumn."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rozanova-bullfinches",
    "artist": "Olga Rozanova",
    "artistRu": "Ольга Розанова",
    "title": "Winter. Bullfinches in a Tree",
    "titleRu": "Зима. Снегири на дереве",
    "year": "1907–1908",
    "medium": [
      "Холст на оргалите, масло",
      "Oil on canvas mounted on hardboard"
    ],
    "size": "63 × 51 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Ж-522",
      "url": "https://my.tretyakov.ru/app/masterpiece/8841",
      "provenance": [
        "Поступило из Музея живописной культуры, 1929.",
        "From the Museum of Painterly Culture, 1929."
      ]
    },
    "show": null,
    "note": [
      "В музейной описи указаны два слоя основы — холст на оргалите. Эти сведения помогают отличить ранний зимний пейзаж от поздних работ Розановой.",
      "The catalogue records two layers of support, canvas on hardboard. That detail helps distinguish this early winter landscape from Rozanova’s later works."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-rozanova-metronome",
    "artist": "Olga Rozanova",
    "artistRu": "Ольга Розанова",
    "title": "Metronome",
    "titleRu": "Метроном",
    "year": "1915",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "46.7 × 33.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "11943",
      "url": "https://my.tretyakov.ru/app/masterpiece/8842",
      "provenance": [
        "Поступило из Музея живописной культуры, 1929.",
        "From the Museum of Painterly Culture, 1929."
      ]
    },
    "show": null,
    "note": [
      "Метроном задаёт темп музыке равномерными ударами. Найдите на холсте повторяющиеся линии, которыми художница могла передать такой ритм.",
      "A metronome marks musical time in regular beats. Look for repeated lines that might suggest that rhythm on the canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-petrov-vodkin-apple-branch",
    "artist": "Kuzma Petrov-Vodkin",
    "artistRu": "Кузьма Петров-Водкин",
    "title": "Pink Still Life. Apple Branch",
    "titleRu": "Розовый натюрморт. Ветка яблони",
    "year": "1918",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "58 × 71 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "4405",
      "url": "https://my.tretyakov.ru/app/masterpiece/8845",
      "provenance": [
        "Поступило от автора, 1920.",
        "Received from the artist in 1920."
      ]
    },
    "show": null,
    "note": [
      "Петров-Водкин создал натюрморт в 1918 году. Это тот самый год, который фигурирует в названии «Петроградской мадонны», написанной двумя годами позже.",
      "Petrov-Vodkin painted the still life in 1918. That same year appears in the title of The Petrograd Madonna, painted two years later."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-larionov-goncharova",
    "artist": "Mikhail Larionov",
    "artistRu": "Михаил Ларионов",
    "title": "Portrait of N. S. Goncharova",
    "titleRu": "Портрет Н.С. Гончаровой",
    "year": "1915",
    "medium": [
      "Картон, гуашь, коллаж, темпера",
      "Gouache, collage and tempera on card"
    ],
    "size": "100 × 87 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "АРХ ГР-2451",
      "url": "https://my.tretyakov.ru/app/masterpiece/8951",
      "provenance": [
        "Дар В.Э. Морица, 1961.",
        "Gift of V. E. Moritz, 1961."
      ]
    },
    "show": null,
    "note": [
      "Автор портрета — Ларионов, модель — Гончарова. В статье музея упомянуты наклеенные на портрет фрагменты театральных афиш.",
      "Larionov is the artist and Goncharova the sitter. The museum account describes pieces of theatre posters pasted onto the portrait."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-crinolines-canvas",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Ladies in Crinolines",
    "titleRu": "Дамы в кринолинах",
    "year": "1909",
    "medium": [
      "Холст, масло",
      "Oil on canvas"
    ],
    "size": "97 × 129.5 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "13226",
      "url": "https://my.tretyakov.ru/app/masterpiece/10872",
      "provenance": [
        "Поступило из Государственного музея нового западного искусства, 1929.",
        "From the State Museum of New Western Art, 1929."
      ]
    },
    "show": null,
    "note": [
      "В собрании хранятся две работы с этим названием. У версии 1909 года основа из холста, ширина 129,5 см и инвентарный номер 13226.",
      "The collection holds two works with this title. The 1909 version is on canvas, 129.5 cm wide, under inventory number 13226."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kandinsky-crinolines-glass",
    "artist": "Wassily Kandinsky",
    "artistRu": "Василий Кандинский",
    "title": "Ladies in Crinolines",
    "titleRu": "Дамы в кринолинах",
    "year": "c. 1918",
    "medium": [
      "Стекло, темпера, гуашь, перо, тушь",
      "Tempera, gouache, pen and ink on glass"
    ],
    "size": "26 × 42 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "Р-4345",
      "url": "https://my.tretyakov.ru/app/masterpiece/8978",
      "provenance": [
        "Дар Г.Д. Костаки, 1977.",
        "Gift of George Costakis, 1977."
      ]
    },
    "show": null,
    "note": [
      "Эта версия выполнена на стекле. Её ширина 42 см — примерно треть ширины одноимённого холста 1909 года.",
      "This version is on glass. At 42 cm across it measures about a third of the width of the 1909 canvas with the same title."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1918"
  },
  {
    "id": "ru-lissitzky-proun-watercolour",
    "artist": "El Lissitzky",
    "artistRu": "Эль Лисицкий",
    "title": "Proun",
    "titleRu": "Проун",
    "year": "c. 1922",
    "medium": [
      "Бумага, акварель, белила, черный карандаш",
      "Watercolour, white pigment and black pencil on paper"
    ],
    "size": "27.1 × 21.2 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "АРХ ГР-3580",
      "url": "https://my.tretyakov.ru/app/masterpiece/9068",
      "provenance": [
        "Приобретено у С.Х. Лисицкой-Кюпперс, вдовы художника, через Дирекцию художественных выставок и панорам, 1959.",
        "Purchased from the artist’s widow Sophie Lissitzky-Küppers via the Directorate of Art Exhibitions and Panoramas, 1959."
      ]
    },
    "show": null,
    "note": [
      "Заглавие «Проун» повторяется у Лисицкого. В описи листа АРХ ГР-3580 указаны акварель, белила и чёрный карандаш, а датировка дана приблизительно.",
      "Lissitzky used the title Proun repeatedly. Sheet АРХ ГР-3580 lists watercolour, white pigment and black pencil and carries an approximate date."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1922"
  },
  {
    "id": "ru-lissitzky-proun-ink",
    "artist": "El Lissitzky",
    "artistRu": "Эль Лисицкий",
    "title": "Proun",
    "titleRu": "Проун",
    "year": "1922",
    "medium": [
      "Бумага, белила, графитный карандаш, тушь",
      "White pigment, graphite and ink on paper"
    ],
    "size": "30 × 22.8 cm",
    "collection": {
      "venueId": "msk-tretyakov-krymsky",
      "inventory": "АРХ ГР-3612",
      "url": "https://my.tretyakov.ru/app/masterpiece/9069",
      "provenance": [
        "Приобретено у С.Х. Лисицкой-Кюпперс, вдовы художника, через Дирекцию художественных выставок и панорам, 1959.",
        "Purchased from the artist’s widow Sophie Lissitzky-Küppers via the Directorate of Art Exhibitions and Panoramas, 1959."
      ]
    },
    "show": null,
    "note": [
      "Для листа АРХ ГР-3612 галерея указывает точный 1922 год. С другим «Проуном» его роднит применение белил, а отличает тушь.",
      "The gallery assigns sheet АРХ ГР-3612 to 1922. Both Prouns use white pigment. Ink sets this one apart."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-serebryakova-snowflakes",
    "artist": "Zinaida Serebryakova",
    "artistRu": "Зинаида Серебрякова",
    "title": "Ballet Dressing Room. Snowflakes (Tchaikovsky’s The Nutcracker)",
    "titleRu": "Балетная уборная. Снежинки (балет П. И. Чайковского «Щелкунчик»)",
    "year": "1923",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "105 × 85 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-8427",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serebryakova_z._e._baletnaya_ubornaya._snezhinki_balet_p.i.chaykovskogo_schelkunchik._1923._zh-8427/index.php",
      "provenance": [
        "В 1966 году музей купил картину у сына художницы Е. Б. Серебрякова в Ленинграде.",
        "The museum bought the painting from the artist’s son, E. B. Serebryakov, in Leningrad in 1966."
      ]
    },
    "show": null,
    "note": [
      "В музейном описании художница попадает за кулисы с помощью дяди, Александра Бенуа. Уточнение «Снежинки» выделяет этот холст в балетной серии.",
      "The museum credits the artist’s uncle, Alexandre Benois, with securing backstage access. The subtitle Snowflakes identifies this canvas within the ballet series."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-chaliapin",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "Portrait of the Singer Feodor Chaliapin",
    "titleRu": "Портрет артиста Ф. И. Шаляпина",
    "year": "1911",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "65 × 81 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-4332",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._portret_artista_f._i._shalyapina._1911._zh-4332/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4332. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4332. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Konstantin Korovin, 1861–1939",
      "titleRu": "Константин Коровин. 1861–1939",
      "url": "https://rusmuseum.ru/exhibitions/archive/konstantin-korovin-1861-1939/",
      "from": "2011-08-10",
      "to": "2011-11-08"
    },
    "note": [
      "Коровин писал Шаляпина в Виши. С портретом работы Кустодиева его объединяет модель, но здесь холст горизонтальный и на одиннадцать лет старше.",
      "Korovin painted Chaliapin in Vichy. Kustodiev painted the same sitter. This canvas is horizontal and predates Kustodiev’s 1922 portrait by eleven years."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-korovin-berendeys",
    "artist": "Konstantin Korovin",
    "artistRu": "Константин Коровин",
    "title": "The Berendeys’ Settlement",
    "titleRu": "Посад Берендеев",
    "year": "1914",
    "medium": [
      "Картон, масло",
      "oil on cardboard"
    ],
    "size": "51.5 × 70 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2009",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._posad_berendeev._1914._zh-2009/index.php",
      "provenance": [
        "Русский музей, инв. Ж-2009. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-2009. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Музей относит эскиз к московской постановке «Снегурочки» Римского-Корсакова в Большом театре. 1914 год датирует работу над декорацией.",
      "The catalogue identifies the design for Rimsky-Korsakov’s The Snow Maiden at the Bolshoi in Moscow. The date 1914 refers to the design."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-mayr-bolshoi",
    "artist": "Johann Georg Mayr",
    "artistRu": "Иоганн Георг Майр",
    "title": "The Bolshoi Theatre in Saint Petersburg",
    "titleRu": "Большой театр в Петербурге",
    "year": "1796–1802",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "76.5 × 116.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-engineers-castle",
      "inventory": "Ж-3151",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/mayr_ig_bolshoy_teatr_v_peterburge_mezhdu_1796_i_1802_zh_3151/index.php",
      "provenance": [
        "Поступил в 1931 году из Александровского дворца-музея в Детском Селе.",
        "The work came from the Alexander Palace Museum in Detskoye Selo in 1931."
      ]
    },
    "show": null,
    "note": [
      "На переднем плане набережная Крюкова канала. По описанию музея старый Каменный театр стоял там, где сейчас Петербургская консерватория.",
      "The Kryukov Canal embankment fills the foreground. The museum places the old Stone Theatre on the site of today’s Saint Petersburg Conservatory."
    ],
    "checked": "2026-12-15",
    "yearRu": "Между 1796 и 1802"
  },
  {
    "id": "ru-golovin-seville",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "A Street in Seville. Act I",
    "titleRu": "Улица Севильи. Действие I",
    "year": "1908",
    "medium": [
      "Бумага на картоне, темпера",
      "tempera on paper laid on cardboard"
    ],
    "size": "69 × 101 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-4347",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ulica_sevili._deystvie_i._1908._zh-4347/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4347. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4347. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В каталоге это первое действие «Кармен» Бизе для Мариинского театра. Эскиз кабачка из второго действия на три сантиметра уже.",
      "The catalogue identifies Act I of Bizet’s Carmen at the Mariinsky. The Act II tavern design is three centimetres narrower."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._kabachok_lilas-pastya._deystvie_2-e._1908._zh-1939/index.php"
  },
  {
    "id": "ru-golovin-tavern",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Lillas Pastia’s Tavern. Act II",
    "titleRu": "Кабачок Лилас-Пастья. Действие 2-е",
    "year": "1908",
    "medium": [
      "Бумага на картоне, темпера",
      "tempera on paper laid on cardboard"
    ],
    "size": "66.5 × 98 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1939",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._kabachok_lilas-pastya._deystvie_2-e._1908._zh-1939/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1939. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1939. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В одном году Головин написал для «Кармен» и улицу, и интерьер. Кабачок относится ко второму действию, ширина листа 98 см.",
      "Golovin designed a street and an interior for Carmen in the same year. The tavern belongs to Act II and measures 98 cm across."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ulica_sevili._deystvie_i._1908._zh-4347/index.php"
  },
  {
    "id": "ru-golovin-seaside",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Village by the Sea. Act I",
    "titleRu": "Деревня на берегу моря. Действие I",
    "year": "1910",
    "medium": [
      "Холст на фанере, темпера",
      "tempera on canvas laid on plywood"
    ],
    "size": "81.5 × 119 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1936",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._derevnya_na_beregu_morya._deystvie_i._1910._zh-1936/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1936. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1936. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В описании указана комедия Мольера «Дон-Жуан» в Александринском театре. Основой для темперы служит холст на фанере.",
      "The entry names Molière’s Don Juan at the Alexandrinsky Theatre. The tempera is on canvas laid on plywood."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._stolovaya_u_don-zhuana._1910._zh-1934/index.php"
  },
  {
    "id": "ru-golovin-dining-room",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Don Juan’s Dining Room",
    "titleRu": "Столовая у Дон-Жуана",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "80 × 119 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1934",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._stolovaya_u_don-zhuana._1910._zh-1934/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1934. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1934. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В описании эскиза к комедии Мольера указано четвёртое действие. «Деревня на берегу моря» из той же пьесы на полтора сантиметра выше при одинаковой ширине.",
      "The entry assigns this set to Act IV of Molière’s play. Village by the Sea, for the same play, has the same width but a different height."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._derevnya_na_beregu_morya._deystvie_i._1910._zh-1936/index.php"
  },
  {
    "id": "ru-golovin-don-juan",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Set Design for Molière’s Don Juan at the Alexandrinsky Theatre",
    "titleRu": "Эскиз декораций к комедии Ж. Б. Мольера «Дон-Жуан» для Александринского театра",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "77 × 99.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1932",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._eskiz_dekoraciy_k_komedii_zh._b._molera_don-zhuan_dlya_aleksandrinskogo_teatra._obsch/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1932. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1932. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В подзаголовке сказано «Общий вид сцены». В отличие от эскиза столовой ширина холста меньше метра.",
      "The subtitle identifies an overall view of the stage. Unlike the dining room design, this canvas is less than a metre wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-golovin-eurydice",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "The Tomb of Eurydice. Act I",
    "titleRu": "Гробница Эвридики. Действие I",
    "year": "1911",
    "medium": [
      "Картон, темпера, гуашь",
      "tempera and gouache on cardboard"
    ],
    "size": "41 × 52 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-8768",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._grobnica_evridiki._deystvie_i._1911._zh-8768/index.php",
      "provenance": [
        "Русский музей, инв. Ж-8768. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-8768. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Музей связывает работу с «Орфеем и Эвридикой» Глюка в Мариинском театре. В этом эскизе Головин сочетал темперу с гуашью.",
      "The museum links the design to Gluck’s Orpheus and Eurydice at the Mariinsky. Golovin combined tempera and gouache here."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-golovin-madrid",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Outside the Walls of Madrid. Act I",
    "titleRu": "У стен Мадрида. Действие I",
    "year": "1917",
    "medium": [
      "Фанера, масло",
      "oil on plywood"
    ],
    "size": "80.5 × 114.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1941",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._u_sten_madrida._deystvie_i._1917._zh-1941/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1941. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1941. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Для «Каменного гостя» Даргомыжского в Мариинском театре Головин работал на фанере. Первое действие написано маслом, третье — темперой.",
      "Golovin worked on plywood for Dargomyzhsky’s The Stone Guest at the Mariinsky. The Act I design uses oil and the Act III design tempera."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._mogila_komandora._1917._zh-1940/index.php"
  },
  {
    "id": "ru-golovin-commander",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "The Commander’s Tomb",
    "titleRu": "Могила командора",
    "year": "1917",
    "medium": [
      "Фанера, темпера",
      "tempera on plywood"
    ],
    "size": "79 × 115 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1940",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._mogila_komandora._1917._zh-1940/index.php",
      "provenance": [
        "В 1919 году работа поступила из собрания П. П. Сувчинского в Петрограде.",
        "The design came from P. P. Suvchinsky’s collection in Petrograd in 1919."
      ]
    },
    "show": null,
    "note": [
      "В «Каменном госте» эта сцена относится к третьему действию. У того же художника есть другая гробница, Эвридики, в эскизе 1911 года к опере Глюка.",
      "The scene belongs to Act III of The Stone Guest. Golovin designed another tomb, Eurydice’s, in 1911 for Gluck’s opera."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._u_sten_madrida._deystvie_i._1917._zh-1941/index.php"
  },
  {
    "id": "ru-golovin-spanish-dance",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Spanish Dance",
    "titleRu": "Испанский танец",
    "year": "1916",
    "medium": [
      "Картон, темпера",
      "tempera on cardboard"
    ],
    "size": "71 × 84.2 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1945",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanskiy_tanec._1916._zh-1945/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1945. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1945. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Музей связывает эскиз с балетом «Арагонская хота» на музыку Глинки в Мариинском театре. Испанское название встречается и у целой серии портретов художника.",
      "The catalogue links this design to the ballet Jota Aragonesa, set to Glinka’s music at the Mariinsky. Spanish subjects also figured in Golovin’s portrait series."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-golovin-kankrin",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Portrait of Vladimir Kankrin",
    "titleRu": "Портрет Владимира Канкрина",
    "year": "1909",
    "medium": [
      "Холст, темпера, пастель",
      "tempera and pastel on canvas"
    ],
    "size": "89 × 89 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1931",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._portret_vladimira_kankrina._1909._zh-1931/index.php",
      "provenance": [
        "В 1909 году портрет поступил от художника в Петербурге.",
        "The portrait came from the artist in Saint Petersburg in 1909."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Alexander Golovin, 1863–1930",
      "titleRu": "Александр Головин. 1863–1930",
      "url": "https://rusmuseum.ru/exhibitions/archive/alexander-golovin-1863-1930/",
      "from": "2013-06-20",
      "to": "2013-09-04"
    },
    "note": [
      "Владимир Канкрин служил в петербургской Конторе императорских театров. Квадратный формат и сочетание темперы с пастелью совпадают в обеих записях.",
      "Vladimir Kankrin worked at the Imperial Theatres Office in Saint Petersburg. Both records agree on the square format and the combination of tempera and pastel."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-golovin-spanish-peasant",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Spanish Peasant Woman",
    "titleRu": "Испанская крестьянка",
    "year": "early 1910s",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "146 × 108 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1957",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanskaya_krestyanka._nachalo_1910-h._zh-1957/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1957. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1957. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Alexander Golovin, 1863–1930",
      "titleRu": "Александр Головин. 1863–1930",
      "url": "https://rusmuseum.ru/exhibitions/archive/alexander-golovin-1863-1930/",
      "from": "2013-06-20",
      "to": "2013-09-04"
    },
    "note": [
      "Музей датирует работу началом 1910-х. Подпись к портрету в архиве выставки подтверждает высоту холста, 146 см.",
      "The museum dates the work to the early 1910s. The exhibition label confirms that the canvas measures 146 cm in height."
    ],
    "checked": "2026-12-15",
    "yearRu": "Начало 1910-х"
  },
  {
    "id": "ru-golovin-red",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Spanish Woman in Red",
    "titleRu": "Испанка в красном",
    "year": "1906–1907",
    "medium": [
      "Холст, темпера, пастель",
      "tempera and pastel on canvas"
    ],
    "size": "70 × 70 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1937",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanka_v_krasnom._1906-1907._zh-1937/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1937. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1937. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "С «Испанкой в зеленом» совпадает датировка. Красный портрет написан на квадратном холсте, а к темпере добавлена пастель.",
      "Spanish Woman in Green shares this date range. The red portrait uses a square canvas and combines tempera with pastel."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanka_v_zelenom._19061907._zh-4348/index.php"
  },
  {
    "id": "ru-golovin-green",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Spanish Woman in Green",
    "titleRu": "Испанка в зеленом",
    "year": "1906–1907",
    "medium": [
      "Картон, темпера",
      "tempera on cardboard"
    ],
    "size": "85 × 68 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-4348",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanka_v_zelenom._19061907._zh-4348/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4348. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4348. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Для этого портрета Головин взял картон. У «Испанки в красном» тех же лет основа другая, холст.",
      "Golovin chose cardboard for this portrait. Its contemporary, Spanish Woman in Red, is on canvas."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanka_v_krasnom._1906-1907._zh-1937/index.php"
  },
  {
    "id": "ru-golovin-balcony",
    "artist": "Alexander Golovin",
    "artistRu": "Александр Головин",
    "title": "Spanish Woman on a Balcony",
    "titleRu": "Испанка на балконе",
    "year": "1911",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "141.5 × 88.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-4346",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ispanka_na_balkone._1911._zh-4346/index.php",
      "provenance": [
        "В 1927 году картина поступила из Государственного музейного фонда в Ленинграде.",
        "The painting came from the State Museum Fund in Leningrad in 1927."
      ]
    },
    "show": null,
    "note": [
      "В серии «Испанок» есть несколько вертикальных портретов. Этот датирован 1911 годом и отличается шириной холста, 88,5 см.",
      "The Spanish series includes several upright portraits. This one dates to 1911 and measures 88.5 cm across."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-roerich-kiss",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Kiss to the Earth",
    "titleRu": "Поцелуй Земле",
    "year": "1912",
    "medium": [
      "Картон, темпера",
      "tempera on cardboard"
    ],
    "size": "62 × 94 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1979",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poceluy_zemle._1912._zh-1979/index.php",
      "provenance": [
        "В 1920 году эскиз поступил из собрания Ж. Л. Румановой в Петрограде.",
        "The design came from Zh. L. Rumanova’s collection in Petrograd in 1920."
      ]
    },
    "show": null,
    "note": [
      "У двух работ Рериха совпадают название, год и размеры. Только карточка Ж-1979 прямо называет эскиз первого действия «Весны священной» Стравинского для Русского сезона 1913 года.",
      "Two works by Roerich share a title, date and dimensions. Of the two entries, only Ж-1979 explicitly identifies a design for Act I of Stravinsky’s The Rite of Spring for the 1913 Russian season."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poceluy_zemle._1912._zh-1982/index.php"
  },
  {
    "id": "ru-roerich-polovtsian",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "The Polovtsian Camp",
    "titleRu": "Половецкий стан",
    "year": "1909",
    "medium": [
      "Картон, пастель, темпера",
      "pastel and tempera on cardboard"
    ],
    "size": "43 × 60 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1983",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poloveckiy_stan._1909._zh-1983/index.php",
      "provenance": [
        "Собрание В. Н. Аргутинского-Долгорукова, Петроград. Год поступления в каталоге указан предположительно, 1919.",
        "Formerly in V. N. Argutinsky-Dolgorukov’s collection in Petrograd. The catalogue gives 1919 as a tentative accession year."
      ]
    },
    "show": null,
    "note": [
      "Музей датирует эскиз к «Половецким пляскам» из «Князя Игоря» 1909 годом. Полная постановка оперы в Лондоне состоялась пять лет спустя.",
      "The museum dates this design for the Polovtsian Dances from Prince Igor to 1909. The complete opera was staged in London five years later."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-roerich-sadko",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Sadko",
    "titleRu": "Садко",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "203 × 700 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-7958",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._sadko._1910._zh-7958/index.php",
      "provenance": [
        "Рерих создал панно для столовой дома Ф. Г. Бажанова в Петербурге.",
        "Roerich made the panel for the dining room of F. G. Bazhanov’s house in Saint Petersburg."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Nicholas Roerich, 1874–1947",
      "titleRu": "Николай Рерих. 1874–1947",
      "url": "https://rusmuseum.ru/exhibitions/archive/nicholas-roerich-1874-1947/",
      "from": "2014-04-09",
      "to": "2014-07-14"
    },
    "note": [
      "Музей отдельно упомянул редкий показ семиметрового «Садко» из «Богатырского фриза». Размер отличает панно от других частей сюиты.",
      "The exhibition text singles out a rare display of the seven-metre Sadko from the Frieze of Heroes. Its width distinguishes it from the other panels."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-roerich-volga",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Volga Svyatoslavich",
    "titleRu": "Вольга Святославович",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "203 × 495 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-7956",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_volga_svyatoslavovich_1910_zh_7956/index.php",
      "provenance": [
        "Поступил из библиотеки имени А. П. Чехова в Ленинграде в 1964 году.",
        "The panel came from the Chekhov Library in Leningrad in 1964."
      ]
    },
    "show": null,
    "note": [
      "В «Богатырском фризе» два панно отличаются по ширине всего на сантиметр. «Вольга Святославович» шире «Микулы Селяниновича».",
      "Two panels in the Frieze of Heroes differ by just one centimetre in width. Volga Svyatoslavich is wider than Mikula Selyaninovich."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_mikula_selyaninovich_1910_zh_7957/index.php"
  },
  {
    "id": "ru-roerich-mikula",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Mikula Selyaninovich",
    "titleRu": "Микула Селянинович",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "203 × 494 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-7957",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_mikula_selyaninovich_1910_zh_7957/index.php",
      "provenance": [
        "В 1964 году панно передала ленинградская библиотека имени А. П. Чехова.",
        "The Chekhov Library in Leningrad transferred the panel in 1964."
      ]
    },
    "show": null,
    "note": [
      "Соседние номера Ж-7956 и Ж-7957 относятся к разным героям. У «Микулы» ширина 494 см при той же высоте, что у «Вольги».",
      "The consecutive numbers Ж-7956 and Ж-7957 identify different heroes. Mikula is 494 cm wide and the same height as Volga."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_volga_svyatoslavovich_1910_zh_7956/index.php"
  },
  {
    "id": "ru-roerich-nightingale",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Nightingale the Robber",
    "titleRu": "Соловей-разбойник",
    "year": "1910",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "202 × 341 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-7954",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_solovey_razboynik_1910_zh_7954/index.php",
      "provenance": [
        "Панно поступило в 1964 году из библиотеки имени А. П. Чехова в Ленинграде.",
        "The panel came from the Chekhov Library in Leningrad in 1964."
      ]
    },
    "show": null,
    "note": [
      "В каталоге панно входит в «Богатырский фриз». Высота 202 см отличает его от «Садко» высотой 203 см.",
      "The museum lists this panel in the Frieze of Heroes. At 202 cm, it is one centimetre shorter than Sadko."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-roerich-dnieper",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Slavs on the Dnieper",
    "titleRu": "Славяне на Днепре",
    "year": "1905",
    "medium": [
      "Картон, темпера",
      "tempera on cardboard"
    ],
    "size": "67 × 89 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1975",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n.k._slavyane_na_dnepre._1905._zh-1975/index.php",
      "provenance": [
        "Музей получил картину из собрания А. А. Коровина в 1920 году.",
        "The work came from A. A. Korovin’s collection in 1920."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Nicholas Roerich, 1874–1947",
      "titleRu": "Николай Рерих. 1874–1947",
      "url": "https://rusmuseum.ru/exhibitions/archive/nicholas-roerich-1874-1947/",
      "from": "2014-04-09",
      "to": "2014-07-14"
    },
    "note": [
      "В подписи к выставке совпадают год, размеры и темпера на картоне. Описание картины связывает интерес Рериха к древним славянам с раскопками.",
      "The exhibition label confirms the date, measurements and tempera on cardboard. The museum traces Roerich’s interest in ancient Slavs to his archaeological work."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-roerich-foreign-guests",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Foreign Guests",
    "titleRu": "Иноземные гости",
    "year": "1901",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "40.5 × 65 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1964",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._inozemnie_gosti._1901._zh-1964/index.php",
      "provenance": [
        "В 1920 году работа поступила из собрания А. А. Коровина в Петрограде.",
        "The work came from A. A. Korovin’s collection in Petrograd in 1920."
      ]
    },
    "show": null,
    "note": [
      "Название близко к «Заморским гостям». Здесь Рерих писал маслом на холсте, а в работе 1902 года выбрал картон.",
      "The title resembles Guests from Overseas. Roerich painted this work on canvas and the 1902 composition on cardboard."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_zamorskie_gosti_1902_zh_1974/index.php"
  },
  {
    "id": "ru-roerich-overseas",
    "artist": "Nicholas Roerich",
    "artistRu": "Николай Рерих",
    "title": "Guests from Overseas",
    "titleRu": "Заморские гости",
    "year": "1902",
    "medium": [
      "Картон, масло",
      "oil on cardboard"
    ],
    "size": "79 × 100 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1974",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_nk_zamorskie_gosti_1902_zh_1974/index.php",
      "provenance": [
        "Поступили в 1927 году из Государственного музейного фонда в Москве.",
        "The painting came from the State Museum Fund in Moscow in 1927."
      ]
    },
    "show": null,
    "note": [
      "Пейзаж на картоне имеет ширину ровно метр. В каталоге «Иноземные гости» 1901 года значительно меньше и написаны на холсте.",
      "This painting on cardboard measures exactly one metre across. The 1901 Foreign Guests is considerably smaller and is painted on canvas."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._inozemnie_gosti._1901._zh-1964/index.php"
  },
  {
    "id": "ru-bakst-self-portrait",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Self-Portrait",
    "titleRu": "Автопортрет",
    "year": "1893",
    "medium": [
      "Картон, масло",
      "oil on cardboard"
    ],
    "size": "34 × 21 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2119",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/bakst_l._s._avtoportret._1893._zh-2119/index.php",
      "provenance": [
        "Портрет поступил из Эрмитажа в 1928 году.",
        "The Hermitage transferred the portrait in 1928."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Léon Bakst, 1866–1924",
      "titleRu": "Лев Бакст. 1866–1924",
      "url": "https://rusmuseum.ru/exhibitions/archive/leon-bakst-1866-1924/",
      "from": "2016-02-24",
      "to": "2016-05-09"
    },
    "note": [
      "Музей показывает этот автопортрет в списке работ к выставке 2016 года. 1893 год и масло на картоне совпадают с предметной записью.",
      "The museum includes the self-portrait in the 2016 exhibition selection. The date and the use of oil on cardboard match the object record."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bakst-autumn",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Autumn (Vase)",
    "titleRu": "Осень (Ваза)",
    "year": "1906",
    "medium": [
      "Бумага на холсте, гуашь, акварель",
      "gouache and watercolour on paper laid on canvas"
    ],
    "size": "116 × 73 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-11121",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/bakst_l._s._osen_vaza._1906._zh-11121/index.php",
      "provenance": [
        "Дар семьи Б. Н. Окунева, Ленинград, 1985 год.",
        "A gift from the family of B. N. Okunev in Leningrad in 1985."
      ]
    },
    "show": null,
    "note": [
      "Второе название помогает узнать работу. В карточке указаны две краски, гуашь и акварель, и бумага, укреплённая на холсте.",
      "The second title helps identify the work. The entry lists gouache and watercolour on paper mounted on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-benois-comedy",
    "artist": "Alexandre Benois",
    "artistRu": "Александр Бенуа",
    "title": "Italian Comedy",
    "titleRu": "Итальянская комедия",
    "year": "1906",
    "medium": [
      "Бумага на холсте, масло",
      "oil on paper laid on canvas"
    ],
    "size": "68.5 × 101 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2102",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/benua_an_italyanskaya_komediya_1906_zh_2102/index.php",
      "provenance": [
        "В 1920 году музей принял работу из коллекции А. А. Коровина в Петрограде.",
        "The work came from A. A. Korovin’s collection in Petrograd in 1920."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-engineers-castle",
      "venue": "State Russian Museum, St Michael’s Castle",
      "city": "Saint Petersburg",
      "title": "Alexandre Benois. The 150th Anniversary of His Birth",
      "titleRu": "Александр Бенуа. К 150-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/archive/aleksandr-benua-k-150-letiyu-so-dnya-rozhdeniya-/",
      "from": "2020-12-09",
      "to": "2021-05-31"
    },
    "note": [
      "Место действия — Версаль времён Людовика XIV. На выставке 2020 года картина отличалась от эскиза декораций к «Петрушке» и названием, и датой.",
      "The setting is Versailles under Louis XIV. The 2020 exhibition checklist distinguishes the painting from the Petrushka stage design by both title and date."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-benois-flora",
    "artist": "Alexandre Benois",
    "artistRu": "Александр Бенуа",
    "title": "The Fountain of Flora at Versailles",
    "titleRu": "Бассейн Флоры в Версале",
    "year": "1905–1906",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "53 × 65 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2094",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/benua_an_basseyn_flori_v_versale_19051906_zh_2094/index.php",
      "provenance": [
        "Картину приобрели в Петрограде у Л. П. Гриценко в 1919 году.",
        "The work was purchased from L. P. Gritsenko in Petrograd in 1919."
      ]
    },
    "show": null,
    "note": [
      "В аннотации музея Версаль безлюден. Зимний вид написан маслом на холсте, а у «Итальянской комедии» с её открытой сценой — бумага на холсте.",
      "The museum describes a deserted Versailles. The winter view is painted directly on canvas, while Italian Comedy with its outdoor stage uses paper mounted on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-benois-apollo",
    "artist": "Alexandre Benois",
    "artistRu": "Александр Бенуа",
    "title": "Apollo and Daphne",
    "titleRu": "Аполлон и Дафна",
    "year": "1908",
    "medium": [
      "Картон, гуашь",
      "gouache on cardboard"
    ],
    "size": "70.5 × 103 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-5552",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/benua_an_apollon_i_dafna_1908_zh_5552/index.php",
      "provenance": [
        "Картина была в собрании Бенуа. В каталоге указан год поступления в Русский музей, 1933.",
        "The work belonged to Benois. The Russian Museum lists 1933 as its accession year."
      ]
    },
    "show": null,
    "note": [
      "Музей описывает летний пейзаж и мифологических персонажей. Здесь Бенуа работал гуашью по картону.",
      "The museum identifies a summer landscape with mythological figures. Benois worked in gouache on cardboard."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-hamlet",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Hamlet and Ophelia",
    "titleRu": "Гамлет и Офелия",
    "year": "1884",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "120 × 89 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1839",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._gamlet_i_ofeliya._1884._zh-1839/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1839. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1839. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Mikhail Vrubel",
      "titleRu": "Михаил Врубель",
      "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel/",
      "from": "2006-12-07",
      "to": "2007-05-10"
    },
    "note": [
      "В архиве ретроспективы приведены размеры 120 × 89 см. Они подтверждают вертикальный формат картины 1884 года на шекспировский сюжет.",
      "The retrospective archive gives 120 × 89 cm, confirming the upright format of this 1884 painting based on Shakespeare."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-bogatyrs",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Thirty-Three Bogatyrs",
    "titleRu": "Тридцать три богатыря",
    "year": "1901",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "180.5 × 230 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1832",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._tridcat_tri_bogatirya._1901._zh-1832/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1832. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1832. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Mikhail Vrubel",
      "titleRu": "Михаил Врубель",
      "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel/",
      "from": "2006-12-07",
      "to": "2007-05-10"
    },
    "note": [
      "Музей помещает картину в раздел иллюстраций. В архиве персональной выставки совпадают год и размер большого холста.",
      "The museum classifies the painting as an illustration. The solo exhibition archive confirms the date and dimensions of the large canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-seraph",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "The Six-Winged Seraph",
    "titleRu": "Шестикрылый Серафим",
    "year": "1904",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "131 × 155 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1838",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m.a._shestikriliy_serafim._1904._zh-1838/index.php",
      "provenance": [
        "В 1918 году картина поступила из собрания Е. М. Терещенко в Петрограде.",
        "The painting came from E. M. Tereshchenko’s collection in Petrograd in 1918."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Mikhail Vrubel. The 165th Anniversary of His Birth",
      "titleRu": "Михаил Врубель. К 165-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel-k-165-letiyu-so-dnya-rozhdeniya/",
      "from": "2022-06-03",
      "to": "2022-11-14",
      "extraUrl": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel/"
    },
    "note": [
      "Полотно фигурирует в двух ретроспективах Врубеля. В архиве 2006 года указаны размеры 131 × 155 см, в 2022 году подтверждена принадлежность Русскому музею.",
      "Two Vrubel retrospectives feature the painting. The 2006 archive gives the dimensions of 131 × 155 cm, while the 2022 label confirms the Russian Museum as lender."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-venice",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Venice",
    "titleRu": "Венеция",
    "year": "1893",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "319 × 134 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1829",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_ma_veneciya_1893_zh_1829/index.php",
      "provenance": [
        "Из собрания К. Д. Арцыбушева. В 1908 году музей приобрёл панно у В. В. фон Мекка в Москве.",
        "Formerly in K. D. Artsybushev’s collection. The museum bought the panel from V. V. von Meck in Moscow in 1908."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Mikhail Vrubel. The 165th Anniversary of His Birth",
      "titleRu": "Михаил Врубель. К 165-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel-k-165-letiyu-so-dnya-rozhdeniya/",
      "from": "2022-06-03",
      "to": "2022-11-14"
    },
    "note": [
      "В архиве выставки указано декоративное панно 1893 года. При ширине 134 см его высота достигает 319 см.",
      "The exhibition archive identifies a decorative panel from 1893. It stands 319 cm high and measures just 134 cm across."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vrubel-lilac",
    "artist": "Mikhail Vrubel",
    "artistRu": "Михаил Врубель",
    "title": "Lady in Lilac (Portrait of Nadezhda Zabela-Vrubel)",
    "titleRu": "Дама в лиловом (Портрет Н. И. Забелы-Врубель)",
    "year": "1904–1905",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "160 × 130 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1833",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._dama_v_lilovom_portret_n._i._zabeli-vrubel._19041905._zh-1833/index.php",
      "provenance": [
        "Русский музей, инв. Ж-1833. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-1833. The record gives no accession date."
      ],
      "extraUrl": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel-k-165-letiyu-so-dnya-rozhdeniya/"
    },
    "show": null,
    "note": [
      "Модель — певица Надежда Забела-Врубель. В её портрете на фоне берёзок из архива выставки 2022 года использована бумага, здесь — холст.",
      "The sitter is the singer Nadezhda Zabela-Vrubel. Her portrait against birch trees in the 2022 exhibition archive is on paper, while this one is on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-rachmaninoff",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "Portrait of the Composer Sergei Rachmaninoff",
    "titleRu": "Портрет композитора С. В. Рахманинова",
    "year": "1925",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "63.7 × 51.6 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-8043",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_k._a._portret_kompozitora_s._v._rahmaninova._1925._zh-8043/index.php",
      "provenance": [
        "В 1964 году портрет поступил от М. В. и С. А. Брайкевичей из Лондона через Министерство культуры СССР.",
        "In 1964 the portrait came from M. V. and S. A. Braikevich in London via the Soviet Ministry of Culture."
      ]
    },
    "show": null,
    "note": [
      "Проверьте две даты в каталоге. Между написанием портрета и его поступлением в музей прошло 39 лет.",
      "Check the two dates in the record. The portrait entered the museum 39 years after it was painted."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-somov-kiss",
    "artist": "Konstantin Somov",
    "artistRu": "Константин Сомов",
    "title": "The Mocked Kiss",
    "titleRu": "Осмеянный поцелуй",
    "year": "1908",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "49 × 58 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2112",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_ka_osmeyanniy_poceluy_1908_zh_2112/index.php",
      "provenance": [
        "Музей получил картину из собрания А. А. Коровина в 1920 году.",
        "The museum received the painting from A. A. Korovin’s collection in 1920."
      ]
    },
    "show": null,
    "note": [
      "Летняя сцена в парке написана маслом на холсте. В отличие от «Поцелуя Земле» Рериха здесь нет указания на театральный эскиз.",
      "This summer scene in a park is painted in oil on canvas. Unlike Roerich’s Kiss to the Earth, it has no designation as a stage design."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-dobuzhinsky-petersburg",
    "artist": "Mstislav Dobuzhinsky",
    "artistRu": "Мстислав Добужинский",
    "title": "Petersburg",
    "titleRu": "Петербург",
    "year": "1914",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "75.5 × 59.2 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2139",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/dobuzhinskiy_m._v._peterburg._1914._zh-2139/index.php",
      "provenance": [
        "В 1920 году картина поступила из собрания А. А. Коровина в Петрограде.",
        "The painting came from A. A. Korovin’s collection in Petrograd in 1920."
      ]
    },
    "show": null,
    "note": [
      "Музей отмечает редкую для пейзажей Добужинского технику масляной живописи. Город зимой показан сверху.",
      "The catalogue notes that Dobuzhinsky rarely painted landscapes in oil. The wintry city appears from above."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bilibin-ship",
    "artist": "Ivan Bilibin",
    "artistRu": "Иван Билибин",
    "title": "The Ship",
    "titleRu": "Корабль",
    "year": "1926",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "105.5 × 89 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9056",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/bilibin_iya_korabl_eskiz_1926_zh_9056/index.php",
      "provenance": [
        "Музей приобрёл эскиз у Н. Л. Ребровой в Ленинграде в 1974 году.",
        "The museum bought the sketch from N. L. Rebrova in Leningrad in 1974."
      ]
    },
    "show": null,
    "note": [
      "Музей обозначает работу как эскиз и относит её к иллюстрациям. Несмотря на графическую известность Билибина, «Корабль» написан маслом на холсте.",
      "The museum classifies the sketch as an illustration. Bilibin is known for his graphic work, but The Ship uses oil on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-sapunov-carousel",
    "artist": "Nikolai Sapunov",
    "artistRu": "Николай Сапунов",
    "title": "Carousel",
    "titleRu": "Карусель",
    "year": "1908",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "146 × 193.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2177",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_nn_karusel_1908_zh-2177/index.php",
      "provenance": [
        "В 1920 году холст поступил из собрания А. А. Коровина.",
        "The canvas came from A. A. Korovin’s collection in 1920."
      ]
    },
    "show": null,
    "note": [
      "В музейной карточке названы жёлтые лошадки и всадник, размахивающий платком. Найдите обе детали в репродукции.",
      "The museum mentions yellow horses and a rider waving a handkerchief. Look for both in the reproduction."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-sapunov-milioti",
    "artist": "Nikolai Sapunov",
    "artistRu": "Николай Сапунов",
    "title": "Portrait of the Artist Nikolai Milioti",
    "titleRu": "Портрет художника Н. Д. Милиоти",
    "year": "1908",
    "medium": [
      "Холст, темпера",
      "tempera on canvas"
    ],
    "size": "55.5 × 48.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2178",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_n._n._portret_hudozhnika_n._d._milioti._1908._zh-2178/index.php",
      "provenance": [
        "Русский музей, инв. Ж-2178. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-2178. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В 1916 году Кустодиев написал того же художника маслом. У Сапунова — темпера и меньший холст.",
      "Kustodiev painted the same artist in oil in 1916. Sapunov used tempera and a smaller canvas."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_n._d._milioti._1916._zh-1882/index.php"
  },
  {
    "id": "ru-serebryakova-house-of-cards",
    "artist": "Zinaida Serebryakova",
    "artistRu": "Зинаида Серебрякова",
    "title": "House of Cards",
    "titleRu": "Карточный домик",
    "year": "1919",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "65 × 75.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-6634",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serebryakova_z.e._kartochniy_domik._1919/index.php",
      "provenance": [
        "Картина поступила в 1957 году от сына художницы Е. Б. Серебрякова в Ленинграде.",
        "The painting came from the artist’s son, E. B. Serebryakov, in Leningrad in 1957."
      ]
    },
    "show": null,
    "note": [
      "В каталоге у работы две рубрики, портрет и бытовой жанр. Для сверки семейной сцены важны год и ширина холста, 75,5 см.",
      "The catalogue files the scene under both portraiture and genre painting. The date and width of 75.5 cm help identify this family group."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-aivazovsky-deluge",
    "artist": "Ivan Aivazovsky",
    "artistRu": "Иван Айвазовский",
    "title": "The Deluge",
    "titleRu": "Всемирный потоп",
    "year": "1864",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "246.5 × 319.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-2203",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/ayvazovskiy_ik_vsemirniy_potop_1864_zh_2203/index.php",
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
      "В списке выставки рядом стоят две библейские картины 1864 года. «Всемирный потоп» шире «Сотворения мира» на 83,5 см.",
      "The exhibition list pairs two biblical paintings from 1864. The Deluge is 83.5 cm wider than The Creation of the World."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/ayvazovskiy_ik_sotvorenie_mira_1864_zh_1789/index.php"
  },
  {
    "id": "ru-perov-troika-study",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Troika. Study",
    "titleRu": "Тройка. Эскиз",
    "year": "1866",
    "medium": [
      "Холст на картоне, масло",
      "oil on canvas laid on cardboard"
    ],
    "size": "16 × 21 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-1155",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/perov_v.g._troyka_etyud._1866/index.php",
      "provenance": [
        "Эскиз поступил в Русский музей в 1932 году из Третьяковской галереи.",
        "The study came from the Tretyakov Gallery in 1932."
      ],
      "extraUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/perov_v._g._troyka._seredina_1860-h._zh-1155/index.php"
    },
    "show": null,
    "note": [
      "Два каталожных описания одного эскиза Ж-1155 дают 1866 год и середину 1860-х. Его размер 16 × 21 см. Большая «Тройка» из Третьяковской галереи имеет номер 364 и размер 124 × 168,5 см.",
      "Two entries for the same study, Ж-1155, give 1866 and the mid-1860s. This work measures 16 × 21 cm. The Tretyakov Gallery’s full painting is no. 364 and measures 124 × 168.5 cm."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://my.tretyakov.ru/app/masterpiece/8400"
  },
  {
    "id": "ru-rokotov-paul",
    "artist": "Fyodor Rokotov",
    "artistRu": "Фёдор Рокотов",
    "title": "Portrait of Grand Duke Paul Petrovich as a Child",
    "titleRu": "Портрет великого князя Павла Петровича в детстве",
    "year": "1761",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "58.5 × 47.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4939",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/rokotov_fs_portret_velikogo_knyazya_pavla_petrovicha_v_detstve_1761_z_4939/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4939. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4939. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the 18th Century",
      "titleRu": "Русское искусство XVIII века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-xviii-century/",
      "permanent": true
    },
    "note": [
      "В постоянной экспозиции указан детский портрет. В описании формата Рокотов вписывает овал в прямоугольный холст.",
      "The permanent display lists Paul’s childhood portrait. The object entry describes an oval within a rectangular canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-borovikovsky-filippova",
    "artist": "Vladimir Borovikovsky",
    "artistRu": "Владимир Боровиковский",
    "title": "Portrait of Olga Filippova",
    "titleRu": "Портрет О. К. Филипповой",
    "year": "1790",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "66.5 × 51.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-5019",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/borovikovskiy_v._l._portret_o._k._filippovoy._1790._zh-5019/index.php",
      "provenance": [
        "В 1905 году картина поступила от Н. Брехт-Берген, урождённой Филипповой. Ранее её хранил А. Н. Филиппов в Петербурге.",
        "The portrait came from N. Brecht-Bergen, née Filippova, in 1905. It had belonged to A. N. Filippov in Saint Petersburg."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the 18th Century",
      "titleRu": "Русское искусство XVIII века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-xviii-century/",
      "permanent": true
    },
    "note": [
      "В перечне постоянной экспозиции стоит фамилия с одним инициалом. Каталог называет Ольгу Кузьминичну Филиппову, урождённую Михайлову.",
      "The permanent display list gives a single initial. The catalogue identifies Olga Kuzminichna Filippova, née Mikhailova."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-losenko-isaac",
    "artist": "Anton Losenko",
    "artistRu": "Антон Лосенко",
    "title": "Abraham Sacrificing His Son Isaac",
    "titleRu": "Авраам приносит в жертву сына своего Исаака",
    "year": "1765",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "202 × 157 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4971",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/losenko_a._p._avraam_prinosit_v_zhertvu_sina_svoego_isaaka._1765._zh-4971/index.php",
      "provenance": [
        "В 1765 году полотно отправили из Парижа в Петербург. В 1766 году его показывали в Императорской Академии художеств.",
        "The canvas travelled from Paris to Saint Petersburg in 1765 and was exhibited at the Imperial Academy of Arts in 1766."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "Russian Art of the 18th Century",
      "titleRu": "Русское искусство XVIII века",
      "url": "https://rusmuseum.ru/exhibitions/permanent-expo/russian-art-of-xviii-century/",
      "permanent": true
    },
    "note": [
      "В перечне экспозиции стоит сокращённое «Жертвоприношение Авраама». Предметная запись называет Исаака и указывает на создание картины в Париже.",
      "The display uses the shorter title Abraham’s Sacrifice. The object record names Isaac and locates the making of the painting in Paris."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-losenko-volkov",
    "artist": "Anton Losenko",
    "artistRu": "Антон Лосенко",
    "title": "Portrait of Fyodor Volkov",
    "titleRu": "Портрет Ф. Г. Волкова",
    "year": "1760 (?), 1763 (?)",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "67 × 53 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4969",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/losenko_ap_portret_fg_volkova1760_1763_zh_4969/index.php",
      "provenance": [
        "Прежде в собрании И. И. Шувалова. Портрет поступил в 1923 году из Музея Академии художеств.",
        "Formerly in I. I. Shuvalov’s collection. The Museum of the Academy of Arts transferred the portrait in 1923."
      ]
    },
    "show": null,
    "note": [
      "Для портрета актёра Фёдора Волкова каталог предлагает два возможных года, 1760 и 1763. Ни один из них не обозначен как окончательный.",
      "The catalogue suggests two possible dates for the portrait of actor Fyodor Volkov, 1760 and 1763. Both carry a question mark."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-losenko-sumarokov",
    "artist": "Anton Losenko",
    "artistRu": "Антон Лосенко",
    "title": "Portrait of Alexander Sumarokov",
    "titleRu": "Портрет А. П. Сумарокова",
    "year": "1760",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "74 × 64.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4966",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/losenko_a._p._portret_a._p._sumarokova._1760._zh-4966/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4966. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4966. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Драматург Александр Сумароков написал «Хорева» и «Синава и Трувора». Этот портрет Лосенко шире портрета актёра Фёдора Волкова на 11,5 см.",
      "Playwright Alexander Sumarokov wrote Khorev and Sinav and Truvor. Losenko’s portrait of him is 11.5 cm wider than the portrait of actor Fyodor Volkov."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-vishnyakov-sarah-fermor",
    "artist": "Ivan Vishnyakov",
    "artistRu": "Иван Вишняков",
    "title": "Portrait of Sarah Eleonora Fermor",
    "titleRu": "Портрет С. Э. Фермор",
    "year": "1749/1750 (?)",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "138 × 114.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4914",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/vishnyakov_se_fermor_portrait/index.php",
      "provenance": [
        "В 1907 году портрет поступил от Н. П. Альбрехт.",
        "The portrait came from N. P. Albrecht in 1907."
      ]
    },
    "show": null,
    "note": [
      "У детских портретов семьи Фермор соседние номера. У портрета девочки высота 138 см и предположительная дата на рубеже 1749 и 1750 годов.",
      "The Fermor children’s portraits have consecutive inventory numbers. The girl’s portrait is 138 cm high and tentatively dated to 1749 or 1750."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/18_19/vishnyakov_vg_fermor_portrait/index.php"
  },
  {
    "id": "ru-vishnyakov-wilhelm-fermor",
    "artist": "Ivan Vishnyakov",
    "artistRu": "Иван Вишняков",
    "title": "Portrait of Wilhelm Georg Fermor",
    "titleRu": "Портрет В. Г. Фермора",
    "year": "second half of the 1750s",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "135 × 109 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4915",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/vishnyakov_vg_fermor_portrait/index.php",
      "provenance": [
        "Поступил от Н. П. Альбрехт в 1907 году.",
        "The portrait came from N. P. Albrecht in 1907."
      ]
    },
    "show": null,
    "note": [
      "Вишняков писал декорации для придворного театра. Среди сохранившихся его работ — портреты детей Фермор. Этот холст на три сантиметра ниже портрета сестры.",
      "Vishnyakov painted scenery for the court theatre. His surviving works include the Fermor children’s portraits. This canvas is three centimetres shorter than the portrait of the sitter’s sister."
    ],
    "checked": "2026-12-15",
    "yearRu": "Вторая половина 1750-х",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/18_19/vishnyakov_se_fermor_portrait/index.php"
  },
  {
    "id": "ru-levitsky-kokorinov",
    "artist": "Dmitry Levitsky",
    "artistRu": "Дмитрий Левицкий",
    "title": "Portrait of Alexander Kokorinov",
    "titleRu": "Портрет А. Ф. Кокоринова",
    "year": "1769",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "134 × 102 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4985",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/levickiy_d._g._portret_a._f._kokorinova._1769._zh-4985/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4985. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4985. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Архитектора можно узнать по предметам на столе слева. Музей называет план здания Академии художеств и академическую печать.",
      "The objects on the table at left identify the architect. The museum points to a plan of the Academy of Arts and the Academy’s seal."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitsky-poltoratsky",
    "artist": "Dmitry Levitsky",
    "artistRu": "Дмитрий Левицкий",
    "title": "Portrait of Mark Poltoratsky",
    "titleRu": "Портрет М. Ф. Полторацкого",
    "year": "1780",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "63 × 49.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4993",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/levickiy_d._g._portret_m._f._poltorackogo._1780._zh-4993/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4993. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4993. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "Музей называет Марка Полторацкого директором Певческой капеллы. Каталог датирует портрет 1780 годом.",
      "The museum identifies Mark Poltoratsky as director of the Court Chapel choir. The catalogue dates this portrait to 1780."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitsky-lvov",
    "artist": "Dmitry Levitsky",
    "artistRu": "Дмитрий Левицкий",
    "title": "Portrait of Nikolai Lvov, Architect, Artist and Poet",
    "titleRu": "Портрет Н. А. Львова, архитектора, художника и поэта",
    "year": "1780s",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "71 × 55.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-5002",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/levickiy_d._g._portret_n._a._lvova_arhitektora_hudozhnika_i_poeta._1780-e._zh-5002/index.php",
      "provenance": [
        "Русский музей, инв. Ж-5002. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-5002. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В заглавии перечислены три занятия Львова. Датировка охватывает десятилетие, поэтому сводить её к 1780 году нельзя.",
      "The title lists three of Lvov’s pursuits. The catalogue dates this painting to the 1780s without assigning an individual year."
    ],
    "checked": "2026-12-15",
    "yearRu": "1780-е"
  },
  {
    "id": "ru-levitsky-catherine",
    "artist": "Dmitry Levitsky",
    "artistRu": "Дмитрий Левицкий",
    "title": "Portrait of Catherine II",
    "titleRu": "Портрет Екатерины II",
    "year": "1782",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "165 × 132 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-41",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/levickiy_d.g._portret_ekaterini_ii._1782._zh-41/index.php",
      "provenance": [
        "В 1923 году портрет поступил из Музея Академии художеств.",
        "The portrait came from the Museum of the Academy of Arts in 1923."
      ]
    },
    "show": null,
    "note": [
      "Сравните с портретом Екатерины работы Рокотова 1779 года. Полотно Левицкого ровно вдвое выше.",
      "Compare this painting with Rokotov’s portrait of Catherine from 1779. Levitsky’s canvas is exactly twice as tall."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/17_19/rokotov_f.s._portret_ekaterini_ii._1779._zh-4949/index.php"
  },
  {
    "id": "ru-rokotov-catherine",
    "artist": "Fyodor Rokotov",
    "artistRu": "Фёдор Рокотов",
    "title": "Portrait of Empress Catherine II",
    "titleRu": "Портрет императрицы Екатерины II",
    "year": "1779",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "82.5 × 64.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4949",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/rokotov_f.s._portret_ekaterini_ii._1779._zh-4949/index.php",
      "provenance": [
        "В 1906 году портрет поступил от А. И. Циммермана.",
        "The portrait came from A. I. Zimmermann in 1906."
      ]
    },
    "show": null,
    "note": [
      "В Русском музее есть и портрет Екатерины работы Левицкого. Эта картина написана тремя годами раньше и имеет номер Ж-4949.",
      "The Russian Museum also holds a portrait of Catherine by Levitsky. This one predates it by three years and carries number Ж-4949."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/17_19/levickiy_d.g._portret_ekaterini_ii._1782._zh-41/index.php"
  },
  {
    "id": "ru-borovikovsky-murtaza",
    "artist": "Vladimir Borovikovsky",
    "artistRu": "Владимир Боровиковский",
    "title": "Portrait of Murtaza Quli Khan",
    "titleRu": "Портрет Муртазы Кули-хана",
    "year": "1796",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "284 × 189.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-5010",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/borovikovskiy_vladimir_lukich_portret_murtazi_kuli_hana_1796/index.php",
      "provenance": [
        "В 1897 году передан из Императорского Эрмитажа.",
        "The portrait came from the Imperial Hermitage in 1897."
      ]
    },
    "show": null,
    "note": [
      "Модель — персидский принц из династии Каджаров. При сверке парадного портрета легко пропустить масштаб, высота полотна почти три метра.",
      "The sitter was a Persian prince of the Qajar dynasty. Check the scale of the state portrait. The canvas stands nearly three metres tall."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-bryullov-pompeii",
    "artist": "Karl Bryullov",
    "artistRu": "Карл Брюллов",
    "title": "The Last Day of Pompeii",
    "titleRu": "Последний день Помпеи",
    "year": "1833",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "456.5 × 651 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-5084",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/zh_5084_bryullov_kp_posledniy_den_pompei/index.php",
      "provenance": [
        "Из собрания А. Н. Демидова. В 1836 году Николай I передал полотно в Академию художеств, а в 1897 году оно поступило в Русский музей из Эрмитажа.",
        "Formerly in A. N. Demidov’s collection. Nicholas I gave the canvas to the Academy of Arts in 1836. It entered the Russian Museum from the Hermitage in 1897."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "venue": "State Russian Museum, Mikhailovsky Palace",
      "city": "Saint Petersburg",
      "title": "The Great Karl. The 225th Anniversary of Karl Bryullov’s Birth",
      "titleRu": "Великий Карл. К 225-летию со дня рождения К. П. Брюллова",
      "url": "https://rusmuseum.ru/exhibitions/archive/velikiy-karl-k-225-letiyu-so-dnya-rozhdeniya-k-p-bryullova/",
      "from": "2024-10-18",
      "to": "2025-05-12"
    },
    "note": [
      "В полном тексте выставки назван большой холст 1833 года. На заглавной иллюстрации проекта стоит 1828 год, поэтому одной подписи для сверки здесь мало.",
      "The full exhibition text names the large 1833 canvas. The lead illustration carries the year 1828, making the caption alone insufficient to identify this work."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-council",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Ceremonial Meeting of the State Council on 7 May 1901, the Centenary of Its Foundation",
    "titleRu": "Торжественное заседание Государственного совета 7 мая 1901 года, в день столетнего юбилея со дня его учреждения",
    "year": "1903",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "400 × 877 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4088",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie_torzhestvennoe_zasedanie_gossoveta_1903_zh_4088/index.php",
      "provenance": [
        "Картина находилась в Мариинском дворце. В 1938 году её передал ленинградский Музей Революции.",
        "The canvas was at the Mariinsky Palace. In 1938 it came from the Museum of the Revolution in Leningrad."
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
      "7 мая 1901 года — дата заседания. Музей датирует саму картину 1903 годом и отдельно упоминает портретные этюды к ней.",
      "7 May 1901 dates the meeting. The museum dates the painting to 1903 and lists the portrait studies for it separately."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-perov-turgenev",
    "artist": "Vasily Perov",
    "artistRu": "Василий Перов",
    "title": "Portrait of Ivan Turgenev",
    "titleRu": "Портрет И. С. Тургенева",
    "year": "1872",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "102 × 80 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4090",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/perov_v._g._portret_i._s.turgeneva._1872._zh-4090/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4090. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4090. The record gives no accession date."
      ]
    },
    "show": null,
    "note": [
      "В том же 1872 году Перов написал и Достоевского. Портрет Тургенева имеет номер Ж-4090 и размер 102 × 80 см.",
      "Perov also painted Dostoevsky in 1872. Turgenev’s portrait carries number Ж-4090 and measures 102 × 80 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-shishkin-ship-grove",
    "artist": "Ivan Shishkin",
    "artistRu": "Иван Шишкин",
    "title": "Ship Timber Grove",
    "titleRu": "Корабельная роща",
    "year": "1898",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "165 × 252 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4125",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korabelnaya_roshcha/index.php",
      "provenance": [
        "Картина поступила от Шишкина в 1898 году.",
        "The canvas came from Shishkin in 1898."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Ivan Shishkin from the Russian Museum and the Tretyakov Gallery",
      "titleRu": "Иван Шишкин. Из собраний Русского музея и Третьяковской галереи",
      "url": "https://rusmuseum.ru/exhibitions/archive/ivan-shishkin-from-the-collections-of-the-russian-museum-and-the-tretyakov-gallery/",
      "from": "2008-04-24",
      "to": "2008-07-20"
    },
    "note": [
      "В архиве совместной выставки двух музеев указаны размеры 165 × 252 см и название владельца, Русский музей. Пейзаж создан близ Елабуги.",
      "The joint exhibition archive gives 165 × 252 cm and identifies the Russian Museum as lender. Shishkin painted the landscape near Yelabuga."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-silence",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Silence",
    "titleRu": "Тишина",
    "year": "1898",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "96 × 128 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4276",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_ii_tishina_1898_zh_4276/index.php",
      "provenance": [
        "Картина из собрания Ивана Морозова поступила из Государственного музейного фонда в 1927 году.",
        "The painting came from Ivan Morozov’s collection via the State Museum Fund in 1927."
      ]
    },
    "show": null,
    "note": [
      "Музей связывает картину с подмосковной усадьбой Богородское. Упоминание Ивана Морозова фиксирует историю владения. Оно не подтверждает участие в конкретной выставке его собрания.",
      "The museum connects the painting with the Bogorodskoye estate near Moscow. The reference to Ivan Morozov documents ownership. A particular exhibition of his collection would need separate evidence."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-levitan-early-spring",
    "artist": "Isaac Levitan",
    "artistRu": "Исаак Левитан",
    "title": "Early Spring",
    "titleRu": "Ранняя весна",
    "year": "1898 (1899?)",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "41.5 × 66.3 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4260",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_i._i._rannyaya_vesna._1898_9._zh-4260/index.php",
      "provenance": [
        "В 1899 году картина поступила с выставки передвижников.",
        "The work came from a Wanderers exhibition in 1899."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Isaac Levitan (1860–1900). The 150th Anniversary of His Birth",
      "titleRu": "Исаак Левитан (1860–1900). К 150-летию со дня рождения",
      "url": "https://rusmuseum.ru/exhibitions/archive/isaac-levitan-1860-1900-to-mark-the-150th-anniversary-since-the-birth-of/",
      "from": "2010-04-15",
      "to": "2010-07-14"
    },
    "note": [
      "На выставке указан 1898 год. В предметной карточке музей допускает и 1899 год. Совпадают название, техника и точные размеры 41,5 × 66,3 см.",
      "The exhibition label gives 1898. The object record also allows for 1899. The title, technique and exact measurements of 41.5 × 66.3 cm agree."
    ],
    "checked": "2026-12-15",
    "yearRu": "1898 (9?)"
  },
  {
    "id": "ru-kuindzhi-rainbow",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "Rainbow",
    "titleRu": "Радуга",
    "year": "1900–1905",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "110 × 171 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-1530",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kuindzhi_ai_raduga_19001905_zh_1530/index.php",
      "provenance": [
        "В 1914 году картина поступила из Общества имени А. И. Куинджи.",
        "The work came from the Kuindzhi Society in 1914."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Arkhip Kuindzhi from the Russian Museum Collection",
      "titleRu": "Архип Куинджи. Из собрания Русского музея",
      "url": "https://rusmuseum.ru/exhibitions/archive/arkhip-kuindzhi-from-the-collection-of-the-russian-museum/",
      "from": "2007-12-26",
      "to": "2008-03-10"
    },
    "note": [
      "Музей называет «Радугу» среди ключевых работ выставки. Предметная карточка уточняет диапазон дат, 1900–1905 годы.",
      "The museum names Rainbow among the highlights. The object entry narrows its date to 1900–1905."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kuindzhi-night-grazing",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "Night Grazing",
    "titleRu": "Ночное",
    "year": "1905–1908",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "107 × 169 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4196",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kuindzhi_ai_nochnoe_1905_1908_zh_4196/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4196. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4196. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Arkhip Kuindzhi from the Russian Museum Collection",
      "titleRu": "Архип Куинджи. Из собрания Русского музея",
      "url": "https://rusmuseum.ru/exhibitions/archive/arkhip-kuindzhi-from-the-collection-of-the-russian-museum/",
      "from": "2007-12-26",
      "to": "2008-03-10"
    },
    "note": [
      "В выставочном тексте «Ночное» указано отдельно от «Лунной ночи на Днепре». Карточка сельского пейзажа упоминает лошадей.",
      "The exhibition text lists Night Grazing separately from Moonlit Night on the Dnieper. The record for the rural landscape mentions horses."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kuindzhi-evening",
    "artist": "Arkhip Kuindzhi",
    "artistRu": "Архип Куинджи",
    "title": "Evening in Ukraine",
    "titleRu": "Вечер на Украине",
    "year": "1878–1901",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "81 × 163 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4190",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kuindzhi_a._i._vecher_na_ukraine._18781901._zh-4190/index.php",
      "provenance": [
        "Русский музей, инв. Ж-4190. В карточке нет даты поступления.",
        "State Russian Museum, inv. Ж-4190. The record gives no accession date."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Arkhip Kuindzhi from the Russian Museum Collection",
      "titleRu": "Архип Куинджи. Из собрания Русского музея",
      "url": "https://rusmuseum.ru/exhibitions/archive/arkhip-kuindzhi-from-the-collection-of-the-russian-museum/",
      "from": "2007-12-26",
      "to": "2008-03-10"
    },
    "note": [
      "Полотно вдвое шире своей высоты с разницей всего в сантиметр. Обе крайние даты в карточке, 1878 и 1901, относятся к одной картине.",
      "The painting measures just one centimetre more than twice its height. The dates 1878 and 1901 in the catalogue both refer to this canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-repin-kuindzhi",
    "artist": "Ilya Repin",
    "artistRu": "Илья Репин",
    "title": "Portrait of the Artist Arkhip Ivanovich Kuindzhi (1842?–1910)",
    "titleRu": "Портрет художника Архипа Ивановича Куинджи (1842?–1910)",
    "year": "1877",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "141.1 × 104.8 cm",
    "collection": {
      "venueId": "spb-rusmuseum-mikhailovsky",
      "inventory": "Ж-4076",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie__portret_hudozhnika_arhipa_ivanovicha_kuindzhi_18421910_1877_zh_4076/index.php",
      "provenance": [
        "Картина поступила в 1930 году из Общества имени А. И. Куинджи в Ленинграде.",
        "The portrait came from the Kuindzhi Society in Leningrad in 1930."
      ]
    },
    "show": null,
    "note": [
      "Куинджи здесь позирует Репину. Годы в скобках относятся к модели, а портрет написан в 1877 году.",
      "Kuindzhi sat for Repin. The years in parentheses refer to the sitter’s life, while the portrait dates to 1877."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-artist-1933",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Self-Portrait (The Artist)",
    "titleRu": "Автопортрет (Художник)",
    "year": "1933",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "73 × 66 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖБ-1516",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zhb_1516/index.php",
      "provenance": [
        "В 1935 году Русский музей купил работу у художника в Ленинграде.",
        "The Russian Museum purchased the work from the artist in Leningrad in 1935."
      ]
    },
    "show": {
      "venueId": "msk-ges-2",
      "city": "Moscow",
      "venue": "GES-2 House of Culture",
      "title": "Still Life. Portrait. Landscape. After Genre",
      "titleRu": "Натюрморт. Портрет. Пейзаж. После жанра",
      "url": "https://ges-2.org/projects/still-life-portrait-landscape-after-genre",
      "extraUrl": "https://cdn.v-a-c.org/v-a-c-static/store/document/891/file/c2305bf863ddc010683c2180d86cbdfa.pdf#page=21",
      "from": "2026-10-15",
      "to": "2027-04-25"
    },
    "note": [
      "В путеводителе ГЭС-2 на странице 40 подпись 3.1 называет «Автопортрет (Художник)», 1933 год, масло на холсте и Русский музей. Красный берет помогает узнать его среди пяти автопортретов.",
      "Label 3.1 on page 40 of the GES-2 guide lists Self-Portrait (The Artist), 1933, oil on canvas, Russian Museum. The red beret helps identify it among the five self-portraits."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-black-square-rm",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Black Square",
    "titleRu": "Черный квадрат",
    "year": "c. 1923",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "106 × 106 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9484",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9484/index.php",
      "provenance": [
        "В 1936 году холст поступил от наследников художника в Ленинграде.",
        "The canvas came from the artist’s heirs in Leningrad in 1936."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Kazimir Malevich. Before and After the Square",
      "titleRu": "Казимир Малевич. До и после квадрата",
      "url": "https://rusmuseum.ru/exhibitions/archive/kazimir-malevich-before-and-after-square/",
      "from": "2013-12-05",
      "to": "2014-02-03"
    },
    "note": [
      "В списке выставки указан «Черный квадрат» около 1923 года. Его сторона равна 106 см. Речь о версии Русского музея, которая появилась после выставки «0,10» 1915 года.",
      "The exhibition list identifies Black Square from around 1923. This 106 cm square is the Russian Museum version, made after the 1915 exhibition 0.10."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1923"
  },
  {
    "id": "ru-malevich-red-cavalry",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Red Cavalry",
    "titleRu": "Красная конница",
    "year": "c. 1932",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "91 × 140 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9435",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9435/index.php",
      "provenance": [
        "В 1936 году картина поступила от наследников Малевича в Ленинграде.",
        "The painting came from Malevich’s heirs in Leningrad in 1936."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Kazimir Malevich. Before and After the Square",
      "titleRu": "Казимир Малевич. До и после квадрата",
      "url": "https://rusmuseum.ru/exhibitions/archive/kazimir-malevich-before-and-after-square/",
      "from": "2013-12-05",
      "to": "2014-02-03"
    },
    "note": [
      "Каталог и список выставки датируют работу приблизительно, около 1932 года. По размерам холста видно, насколько широким было поле для движения фигур.",
      "The catalogue and exhibition checklist both give an approximate date of 1932. The canvas dimensions show how much space the artist gave the figures to move across."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1932"
  },
  {
    "id": "ru-malevich-black-cross",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Black Cross",
    "titleRu": "Черный крест",
    "year": "c. 1923",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "106 × 106.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9485",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9485/index.php",
      "provenance": [
        "В 1936 году работа поступила от наследников в Ленинграде. Каталог упоминает передачу Министерством культуры СССР в 1977 году.",
        "The work came from the heirs in Leningrad in 1936. The catalogue also records a transfer by the Soviet Ministry of Culture in 1977."
      ]
    },
    "show": null,
    "note": [
      "У «Чёрного креста» и «Чёрного квадрата» одинаковая высота, 106 см. Крест шире на полсантиметра. В списке работ 2013 года указан квадрат. Для креста требуется отдельное подтверждение.",
      "Black Cross and Black Square are both 106 cm high. The cross is half a centimetre wider. The label for the square in the 2013 archive cannot establish a display of the cross."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1923",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9484/index.php"
  },
  {
    "id": "ru-malevich-black-circle",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Black Circle",
    "titleRu": "Черный круг",
    "year": "c. 1923",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "105.5 × 106 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9472",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/malevich_ks_cherniy_krug_okolo_1923_zh_9472/index.php",
      "provenance": [
        "Поступил от наследников в 1936 году. В записи также указана передача Министерством культуры СССР в 1977 году.",
        "The work came from the heirs in 1936. The record also notes a transfer by the Soviet Ministry of Culture in 1977."
      ]
    },
    "show": null,
    "note": [
      "Музей включает круг в триптих с квадратом и крестом. Высота этой части 105,5 см, на полсантиметра меньше высоты двух других полотен.",
      "The museum groups the circle, square and cross as a triptych. At 105.5 cm, this canvas is half a centimetre shorter than the other two."
    ],
    "checked": "2026-12-15",
    "yearRu": "Около 1923",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9485/index.php"
  },
  {
    "id": "ru-malevich-red-square",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Red Square (Painterly Realism of a Peasant Woman in Two Dimensions)",
    "titleRu": "Красный квадрат (Живописный реализм крестьянки в двух измерениях)",
    "year": "1915",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "53 × 53 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1643",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zhb_1643/index.php",
      "provenance": [
        "Из собрания Музея художественной культуры. Поступил в 1926 году через Государственный институт художественной культуры.",
        "From the Museum of Artistic Culture. The painting arrived via the State Institute of Artistic Culture in 1926."
      ]
    },
    "show": null,
    "note": [
      "У «Красного квадрата» есть второе название о крестьянке. Его сторона составляет ровно половину стороны «Чёрного квадрата» из Русского музея.",
      "The subtitle refers to a peasant woman. Each side of Red Square is exactly half as long as a side of the Russian Museum’s Black Square."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_9484/index.php"
  },
  {
    "id": "ru-malevich-mona-lisa",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "Composition with the Mona Lisa (Partial Eclipse)",
    "titleRu": "Композиция с Джокондой («Частичное затмение»)",
    "year": "1914",
    "medium": [
      "Холст, бумага, масло, графитный карандаш",
      "oil, paper and graphite on canvas"
    ],
    "size": "62.5 × 49.3 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "ЖС-440",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/malevich_k.s._kompoziciya_s_dzhokondoy_chastichnoe_zatmenie._1914._zhs-440/index.php",
      "provenance": [
        "В 1991 году работа поступила от Н. Н. Суетиной в Ленинграде.",
        "The work came from N. N. Suetina in Leningrad in 1991."
      ]
    },
    "show": null,
    "note": [
      "Часть заглавия «Частичное затмение» помогает найти работу в каталоге. Среди материалов музей указывает и бумагу, и графитный карандаш.",
      "The subtitle Partial Eclipse helps locate the work in the catalogue. The museum lists both paper and graphite among the materials."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-malevich-aviator",
    "artist": "Kazimir Malevich",
    "artistRu": "Казимир Малевич",
    "title": "The Aviator",
    "titleRu": "Авиатор",
    "year": "1914",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "125 × 65 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Жб-1348",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zhb_1348/index.php",
      "provenance": [
        "В 1920 году холст поступил из фонда Государственного музейного отдела ИЗО Наркомпроса в Москве.",
        "The canvas came from the state museum holdings of the Fine Arts Department of Narkompros in Moscow in 1920."
      ]
    },
    "show": null,
    "note": [
      "Рассмотрите в музейной репродукции белый силуэт рыбы. Холст почти вдвое выше своей ширины. В аннотации музей разбирает игру слов художника.",
      "Look for a white fish silhouette in the museum image. The text discusses the artist’s wordplay on this canvas, almost twice as high as it is wide."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-transfiguration",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "The Transfiguration of an Intellectual (The Transfiguration of Man)",
    "titleRu": "Перерождение интеллигента (Перерождение человека)",
    "year": "1914–1915",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "116.5 × 154 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-8911",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p.n._pererozhdenie_intelligenta._19141915._zh-8911/index.php",
      "provenance": [
        "В 1973 году картина поступила от Е. Н. Глебовой, сестры художника.",
        "The painting came from the artist’s sister, E. N. Glebova, in 1973."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Pavel Filonov. Witness of the Invisible",
      "titleRu": "Павел Филонов. Очевидец незримого",
      "url": "https://rusmuseum.ru/exhibitions/archive/pavel-filonov-the-witness-of-the-invisible/",
      "from": "2006-07-17",
      "to": "2006-11-07"
    },
    "note": [
      "На выставке название короче. Сверку с полной записью позволяют сделать годы создания и точные размеры 116,5 × 154 см.",
      "The exhibition uses a shorter title. The date range and the exact dimensions of 116.5 × 154 cm match the full catalogue entry."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-farmer",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "Collective Farmer",
    "titleRu": "Колхозник",
    "year": "1931",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "69.5 × 53 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9585",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p._n._kolhoznik._1931._zh-9585/index.php",
      "provenance": [
        "В 1978 году портрет подарила музею сестра художника Е. Н. Глебова.",
        "The artist’s sister, E. N. Glebova, donated the portrait in 1978."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Pavel Filonov. Witness of the Invisible",
      "titleRu": "Павел Филонов. Очевидец незримого",
      "url": "https://rusmuseum.ru/exhibitions/archive/pavel-filonov-the-witness-of-the-invisible/",
      "from": "2006-07-17",
      "to": "2006-11-07"
    },
    "note": [
      "В архиве ретроспективы 2006 года сохранена подпись к портрету. Указаны 1931 год и размеры 69,5 × 53 см.",
      "The 2006 retrospective archive retains the label for the portrait. It gives the year 1931 and measurements of 69.5 × 53 cm."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-shock-workers",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "Shock Workers (Masters of Analytical Art)",
    "titleRu": "Ударники (Мастера аналитического искусства)",
    "year": "1934–1935",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "82 × 72 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9610",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p.n._udarniki_mastera_analiticheskogo_iskusstva._19341935._zh-9610/index.php",
      "provenance": [
        "Дар Е. Н. Глебовой, сестры художника, в 1978 году.",
        "A gift from the artist’s sister, E. N. Glebova, in 1978."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-marble",
      "venue": "State Russian Museum, Marble Palace",
      "city": "Saint Petersburg",
      "title": "The Filonov School",
      "titleRu": "Школа Филонова",
      "url": "https://rusmuseum.ru/exhibitions/archive/shkola-filonova/",
      "from": "2023-10-06",
      "to": "2024-04-14"
    },
    "note": [
      "Второе название отсылает к объединению, которому посвятили выставку в Мраморном дворце. Картина указана в перечне работ Русского музея.",
      "The subtitle names the group celebrated by the Marble Palace exhibition. Its checklist credits the painting to the Russian Museum."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-glebova",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "Portrait of the Singer Evdokia Glebova",
    "titleRu": "Портрет певицы Е. Н. Глебовой",
    "year": "1915",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "97.5 × 77.5 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9539",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_portret_pevici_e_n_glebovoy_1915_zh_9539/index.php",
      "provenance": [
        "Дар Е. Н. Глебовой в 1977 году, Ленинград.",
        "A gift from E. N. Glebova in Leningrad in 1977."
      ]
    },
    "show": null,
    "note": [
      "Одна фамилия встречается в двух частях записи. Евдокия Глебова, певица и сестра художника, позировала для портрета, а спустя 62 года передала его музею.",
      "One name appears twice in the record. Evdokia Glebova, a singer and the artist’s sister, sat for the portrait and donated it 62 years later."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-filonov-feast",
    "artist": "Pavel Filonov",
    "artistRu": "Павел Филонов",
    "title": "The Feast of Kings",
    "titleRu": "Пир королей",
    "year": "1912–1913",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "175 × 215 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-9575",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_pir_koroley_1912_1913_zh_9575/index.php",
      "provenance": [
        "В 1977 году полотно подарила Е. Н. Глебова, сестра художника.",
        "The artist’s sister, E. N. Glebova, donated the canvas in 1977."
      ]
    },
    "show": {
      "venueId": "spb-rusmuseum-benois",
      "venue": "State Russian Museum, Benois Wing",
      "city": "Saint Petersburg",
      "title": "Pavel Filonov",
      "titleRu": "Павел Филонов",
      "url": "https://rusmuseum.ru/exhibitions/archive/pavel-filonov/",
      "from": "2002-01-01",
      "to": "2003-03-01"
    },
    "note": [
      "В архиве Русского музея «Пир королей» датирован 1913 годом. Предметная запись Ж-9575 уточняет, что картина создавалась в 1912–1913 годах.",
      "The Russian Museum archive dates The Feast of Kings to 1913. Object entry Ж-9575 gives the fuller date range of 1912–1913."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-somov",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Portrait of Konstantin Somov",
    "titleRu": "Портрет К. А. Сомова",
    "year": "1914",
    "medium": [
      "Картон, пастель",
      "pastel on cardboard"
    ],
    "size": "75 × 62 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1862",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_k._a._somova._1914._zh-1862/index.php",
      "provenance": [
        "Музей приобрёл портрет у художника в Петрограде в 1920 году.",
        "The museum bought the portrait from the artist in Petrograd in 1920."
      ]
    },
    "show": null,
    "note": [
      "Каталог называет портрет этюдом к групповой картине художников «Мира искусства». В 1926 году Кустодиев заново прописал повреждённую пастель.",
      "The catalogue identifies a study for a group portrait of the World of Art artists. Kustodiev reworked the damaged pastel in 1926."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "ru-kustodiev-milioti",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Portrait of Nikolai Milioti",
    "titleRu": "Портрет Н. Д. Милиоти",
    "year": "1916",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "88 × 70 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-1882",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_n._d._milioti._1916._zh-1882/index.php",
      "provenance": [
        "В 1938 году портрет приобрели у вдовы художника Ю. Е. Кустодиевой в Ленинграде.",
        "The portrait was bought from the artist’s widow, Yu. E. Kustodieva, in Leningrad in 1938."
      ]
    },
    "show": null,
    "note": [
      "Николая Милиоти писал и Сапунов. Между двумя портретами восемь лет, и только у Кустодиева в графе техники стоит масло.",
      "Sapunov also painted Nikolai Milioti. The portraits are eight years apart. Only Kustodiev’s entry lists oil."
    ],
    "checked": "2026-12-15",
    "comparisonUrl": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_n._n._portret_hudozhnika_n._d._milioti._1908._zh-2178/index.php"
  },
  {
    "id": "ru-kustodiev-booths",
    "artist": "Boris Kustodiev",
    "artistRu": "Борис Кустодиев",
    "title": "Fairground Booths",
    "titleRu": "Балаганы",
    "year": "1917",
    "medium": [
      "Холст, масло",
      "oil on canvas"
    ],
    "size": "80 × 93 cm",
    "collection": {
      "venueId": "spb-rusmuseum-benois",
      "inventory": "Ж-4357",
      "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_bm_balagani_1917_zh4357/index.php",
      "provenance": [
        "В 1917 году работу подарил Я. И. Савич в Петрограде.",
        "Ya. I. Savich donated the work in Petrograd in 1917."
      ]
    },
    "show": null,
    "note": [
      "Дата создания совпадает с годом дара. В каталоге эта зимняя сцена на городской площади имеет номер Ж-4357.",
      "The work was donated the same year it was painted. The catalogue lists the winter scene in a city square under Ж-4357."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-435600",
    "artist": "Hans Baldung (called Hans Baldung Grien)",
    "artistRu": "Ганс Бальдунг Грин",
    "title": "Saint John on Patmos",
    "titleRu": "Святой Иоанн на Патмосе",
    "year": "ca. 1511",
    "yearRu": "около 1511",
    "medium": [
      "масло, золото и белый металл на еловой доске",
      "Oil, gold, and white metal on spruce"
    ],
    "size": "89.5 × 76.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1983.451",
      "url": "https://www.metmuseum.org/art/collection/search/435600",
      "provenance": [
        "Приобретение при участии фондов Роджерса и Флетчера и других дарителей, 1983.",
        "Purchase with the Rogers and Fletcher Funds and other contributions, 1983."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 607",
      "titleRu": "Зал 607",
      "url": "https://www.metmuseum.org/art/collection/search/435600",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Первоначально еловая доска была частью триптиха, заказанного религиозным орденом из Страсбурга. Живописная поверхность 87,3 × 75,6 см.",
      "The spruce panel originally belonged to a triptych commissioned by a religious order in Strasbourg. Painted surface 87.3 × 75.6 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435600.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435600",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435621",
    "artist": "Jules Bastien-Lepage",
    "artistRu": "Жюль Бастьен-Лепаж",
    "title": "Joan of Arc",
    "titleRu": "Жанна д’Арк",
    "year": "1879",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "254 × 279.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "89.21.1",
      "url": "https://www.metmuseum.org/art/collection/search/435621",
      "provenance": [
        "Дар Эрвина Дэвиса, 1889.",
        "Gift of Erwin Davis, 1889."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 827",
      "titleRu": "Зал 827",
      "url": "https://www.metmuseum.org/art/collection/search/435621",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Художник родился в Лотарингии, как и его героиня. Картина написана через восемь лет после потери Францией части этой провинции.",
      "The painter and his subject both came from Lorraine. France had lost part of the province eight years before he painted Joan."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435621.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435621",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435641",
    "artist": "Giovanni Bellini",
    "artistRu": "Джованни Беллини",
    "title": "Madonna and Child",
    "titleRu": "Мадонна с Младенцем",
    "year": "late 1480s",
    "yearRu": "конец 1480-х",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "88.9 × 71.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "08.183.1",
      "url": "https://www.metmuseum.org/art/collection/search/435641",
      "provenance": [
        "Фонд Роджерса, 1908.",
        "Rogers Fund, 1908."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 606",
      "titleRu": "Зал 606",
      "url": "https://www.metmuseum.org/art/collection/search/435641",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Отодвинутый за спиной Марии полог открывает вид на пейзаж. Сравните голые ветви с зеленью вдали.",
      "The cloth behind Mary has been drawn aside to reveal the landscape. Compare bare branches with the green landscape."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435641.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435641",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435702",
    "artist": "Rosa Bonheur",
    "artistRu": "Роза Бонёр",
    "title": "The Horse Fair",
    "titleRu": "Ярмарка лошадей",
    "year": "1852–55",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "244.5 × 506.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "87.25",
      "url": "https://www.metmuseum.org/art/collection/search/435702",
      "provenance": [
        "Дар Корнелиуса Вандербильта, 1887.",
        "Gift of Cornelius Vanderbilt, 1887."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 812",
      "titleRu": "Зал 812",
      "url": "https://www.metmuseum.org/art/collection/search/435702",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Слева вдали виден парижский госпиталь Сальпетриер. Полтора года художница дважды в неделю приходила на бульвар делать наброски.",
      "The Salpêtrière hospital appears in the distance at left. Bonheur sketched at the Paris horse market twice a week for eighteen months."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435702.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435702",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435728",
    "artist": "Botticelli (Alessandro di Mariano Filipepi)",
    "artistRu": "Сандро Боттичелли",
    "title": "The Last Communion of Saint Jerome",
    "titleRu": "Последнее причастие святого Иеронима",
    "year": "early 1490s",
    "yearRu": "начало 1490-х",
    "medium": [
      "темпера и золото на дереве",
      "Tempera and gold on wood"
    ],
    "size": "34.3 × 25.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.642",
      "url": "https://www.metmuseum.org/art/collection/search/435728",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 604",
      "titleRu": "Зал 604",
      "url": "https://www.metmuseum.org/art/collection/search/435728",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Флорентийский торговец шерстью Франческо дель Пульезе заказал эту небольшую доску. Вглядитесь в руки братьев, поддерживающих Иеронима.",
      "Florentine wool merchant Francesco del Pugliese commissioned this small panel. Look at the hands of the brethren holding Jerome up."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435728.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435728",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435739",
    "artist": "François Boucher",
    "artistRu": "Франсуа Буше",
    "title": "The Toilette of Venus",
    "titleRu": "Туалет Венеры",
    "year": "1751",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "108.3 × 85.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "20.155.9",
      "url": "https://www.metmuseum.org/art/collection/search/435739",
      "provenance": [
        "Завещание Уильяма К. Вандербильта, 1920.",
        "Bequest of William K. Vanderbilt, 1920."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 631",
      "titleRu": "Зал 631",
      "url": "https://www.metmuseum.org/art/collection/search/435739",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Работу заказала мадам де Помпадур. Холст изначально вставили в резные деревянные панели её замка Бельвю.",
      "Madame de Pompadour commissioned this canvas for the carved wall panelling of her Château de Bellevue."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435739.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435739",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435802",
    "artist": "Bronzino (Agnolo di Cosimo di Mariano)",
    "artistRu": "Аньоло Бронзино",
    "title": "Portrait of a Young Man",
    "titleRu": "Портрет молодого человека",
    "year": "1530s",
    "yearRu": "1530-е",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "95.6 × 74.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.16",
      "url": "https://www.metmuseum.org/art/collection/search/435802",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 612",
      "titleRu": "Зал 612",
      "url": "https://www.metmuseum.org/art/collection/search/435802",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Имя модели осталось неизвестным. Музей осторожно предполагает, что молодой человек держит сборник стихов.",
      "The sitter remains unidentified. The museum suggests that the volume in his hands may be poetry."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435802.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435802",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435809",
    "artist": "Pieter Bruegel the Elder",
    "artistRu": "Питер Брейгель Старший",
    "title": "The Harvesters",
    "titleRu": "Жатва",
    "year": "1565",
    "medium": [
      "масло на дубовой доске",
      "Oil on oak"
    ],
    "size": "119 × 162 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "19.164",
      "url": "https://www.metmuseum.org/art/collection/search/435809",
      "provenance": [
        "Фонд Роджерса, 1919.",
        "Rogers Fund, 1919."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/437097"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 638",
      "titleRu": "Зал 638",
      "url": "https://www.metmuseum.org/art/collection/search/435809",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Одна из шести картин цикла. Сравните силуэт наклонившейся женщины с треугольной формой снопов. Живописная поверхность 116,5 × 159,5 см.",
      "One of six pictures in a cycle. Compare the shape of the stooping woman with the triangles formed by the wheat. Painted surface 116.5 × 159.5 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435809.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435809",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435817",
    "artist": "Hendrick ter Brugghen",
    "artistRu": "Хендрик Тербрюгген",
    "title": "The Crucifixion with the Virgin and Saint John",
    "titleRu": "Распятие с Богоматерью и святым Иоанном",
    "year": "ca. 1624–25",
    "yearRu": "около 1624–25",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "154.9 × 102.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "56.228",
      "url": "https://www.metmuseum.org/art/collection/search/435817",
      "provenance": [
        "Средства нескольких дарителей, 1956.",
        "Funds from various donors, 1956."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 621",
      "titleRu": "Зал 621",
      "url": "https://www.metmuseum.org/art/collection/search/435817",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "По сторонам креста художник оставил двух свидетелей. Проследите, как их жесты направляют взгляд к Христу.",
      "Two witnesses stand on either side of the cross. Follow their gestures towards Christ."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435817.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435817",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435826",
    "artist": "Sir Edward Burne-Jones",
    "artistRu": "Эдвард Бёрн-Джонс",
    "title": "The Love Song",
    "titleRu": "Песнь любви",
    "year": "1868–77",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "114.3 × 155.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "47.26",
      "url": "https://www.metmuseum.org/art/collection/search/435826",
      "provenance": [
        "Эндаумент Альфреда Н. Паннетта, 1947.",
        "The Alfred N. Punnett Endowment Fund, 1947."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 516",
      "titleRu": "Зал 516",
      "url": "https://www.metmuseum.org/art/collection/search/435826",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Кто приводит в движение мехи органа? Стрелы за плечом у фигуры справа выдают Купидона.",
      "Who works the organ bellows? The arrows slung over the figure’s shoulder at right identify Cupid."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435826.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435826",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435839",
    "artist": "Canaletto (Giovanni Antonio Canal)",
    "artistRu": "Каналетто",
    "title": "Piazza San Marco",
    "titleRu": "Площадь Сан-Марко",
    "year": "late 1720s",
    "yearRu": "конец 1720-х",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "68.6 × 112.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1988.162",
      "url": "https://www.metmuseum.org/art/collection/search/435839",
      "provenance": [
        "Приобретение на средства миссис Чарльз Райтсман, 1988.",
        "Purchase, Mrs. Charles Wrightsman Gift, 1988."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 644",
      "titleRu": "Зал 644",
      "url": "https://www.metmuseum.org/art/collection/search/435839",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Сравните картину с современной фотографией площади. Каналетто сократил число окон на колокольне.",
      "Compare the painting with a photograph of the piazza. Canaletto reduced the number of windows in the bell tower."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435839.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435839",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435844",
    "artist": "Caravaggio (Michelangelo Merisi)",
    "artistRu": "Караваджо",
    "title": "The Musicians",
    "titleRu": "Музыканты",
    "year": "1597",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "92.1 × 118.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "52.81",
      "url": "https://www.metmuseum.org/art/collection/search/435844",
      "provenance": [
        "Фонд Роджерса, 1952.",
        "Rogers Fund, 1952."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 620",
      "titleRu": "Зал 620",
      "url": "https://www.metmuseum.org/art/collection/search/435844",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Второго юношу справа музей называет автопортретом Караваджо. Купидон даёт ключ к прочтению всей группы как аллегории музыки.",
      "The Met identifies the second boy from the right as a self-portrait. Cupid’s presence suggests an allegory of music."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435844.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435844",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435851",
    "artist": "Vittore Carpaccio",
    "artistRu": "Витторе Карпаччо",
    "title": "The Meditation on the Passion",
    "titleRu": "Размышление о Страстях Христовых",
    "year": "ca. 1490",
    "yearRu": "около 1490",
    "medium": [
      "масло и темпера на дереве",
      "Oil and tempera on wood"
    ],
    "size": "70.5 × 86.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "11.118",
      "url": "https://www.metmuseum.org/art/collection/search/435851",
      "provenance": [
        "Фонд Джона Стюарта Кеннеди, 1911.",
        "John Stewart Kennedy Fund, 1911."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 606",
      "titleRu": "Зал 606",
      "url": "https://www.metmuseum.org/art/collection/search/435851",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "На сломанном троне видны знаки, имитирующие древнееврейское письмо. Найдите над ним птицу, символ души. Живописная поверхность 66,5 × 84,5 см.",
      "The broken throne bears marks imitating Hebrew script. Look above it for a bird symbolising the soul. Painted surface 66.5 × 84.5 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435851.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435851",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435853",
    "artist": "Annibale Carracci",
    "artistRu": "Аннибале Карраччи",
    "title": "The Coronation of the Virgin",
    "titleRu": "Коронование Богоматери",
    "year": "after 1595",
    "yearRu": "после 1595",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "117.8 × 141.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1971.155",
      "url": "https://www.metmuseum.org/art/collection/search/435853",
      "provenance": [
        "Приобретение при участии семьи Портер и с использованием завещания Аделаиды Милтон де Гроот через обмен, 1971.",
        "Purchase with a Porter family gift and the bequest of Adelaide Milton de Groot, by exchange, 1971."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 620",
      "titleRu": "Зал 620",
      "url": "https://www.metmuseum.org/art/collection/search/435853",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Кардинал Пьетро Альдобрандини заказал картину вскоре после приезда художника в Рим в 1595 году.",
      "Cardinal Pietro Aldobrandini commissioned the painting shortly after the artist arrived in Rome in 1595."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435853.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435853",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435868",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "The Card Players",
    "titleRu": "Игроки в карты",
    "year": "1890–92",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "65.4 × 81.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "61.101.1",
      "url": "https://www.metmuseum.org/art/collection/search/435868",
      "provenance": [
        "Завещание Стивена К. Кларка, 1960.",
        "Bequest of Stephen C. Clark, 1960."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/435876"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 826",
      "titleRu": "Зал 826",
      "url": "https://www.metmuseum.org/art/collection/search/435868",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "У Сезанна несколько версий сюжета. У нью-йоркского холста ширина 81,9 см. Сосчитайте игроков и зрителей по отдельности.",
      "Cézanne painted several versions. The New York canvas is 81.9 cm wide. Count the players and the onlookers separately."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435868.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435868",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435876",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Madame Cézanne (Hortense Fiquet, 1850–1922) in a Red Dress",
    "titleRu": "Мадам Сезанн (Ортанс Фике, 1850–1922) в красном платье",
    "year": "1888–90",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "116.5 × 89.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "62.45",
      "url": "https://www.metmuseum.org/art/collection/search/435876",
      "provenance": [
        "Фонд приобретений Генри Иттлсона-младшего и его супруги, 1962.",
        "The Mr. and Mrs. Henry Ittleson Jr. Purchase Fund, 1962."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/435868"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 823",
      "titleRu": "Зал 823",
      "url": "https://www.metmuseum.org/art/collection/search/435876",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Четырежды Сезанн писал жену в этом платье. Только здесь интерьер так подробно обставлен. Ориентиром служит высокая жёлтая спинка кресла.",
      "Of four portraits of his wife in this dress, this alone shows an elaborate interior. Look for the high yellow chair back."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435876.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435876",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435882",
    "artist": "Paul Cézanne",
    "artistRu": "Поль Сезанн",
    "title": "Still Life with Apples and a Pot of Primroses",
    "titleRu": "Натюрморт с яблоками и горшком примул",
    "year": "ca. 1890",
    "yearRu": "около 1890",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "73 × 92.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "51.112.1",
      "url": "https://www.metmuseum.org/art/collection/search/435882",
      "provenance": [
        "Завещание Сэма А. Льюисона, 1951.",
        "Bequest of Sam A. Lewisohn, 1951."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 826",
      "titleRu": "Зал 826",
      "url": "https://www.metmuseum.org/art/collection/search/435882",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "По подсчёту музея, растения в горшках встречаются только в трёх натюрмортах Сезанна. Здесь примулы соседствуют с яблоками.",
      "The Met counts just three Cézanne still lifes with potted plants. Here the primroses share the table with apples."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435882.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435882",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435888",
    "artist": "Jean Siméon Chardin",
    "artistRu": "Жан Симеон Шарден",
    "title": "Soap Bubbles",
    "titleRu": "Мыльные пузыри",
    "year": "ca. 1733–34",
    "yearRu": "около 1733–34",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "61 × 63.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.24",
      "url": "https://www.metmuseum.org/art/collection/search/435888",
      "provenance": [
        "Фонд Уэнтворта, 1949.",
        "Wentworth Fund, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 629",
      "titleRu": "Зал 629",
      "url": "https://www.metmuseum.org/art/collection/search/435888",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "За прозрачной плёнкой пузыря легко упустить второго участника сцены. Из-за парапета выглядывает ребёнок.",
      "It is easy to miss a second participant while studying the translucent bubble. A child peers over the ledge."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435888.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435888",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435896",
    "artist": "Petrus Christus",
    "artistRu": "Петрус Кристус",
    "title": "Portrait of a Carthusian",
    "titleRu": "Портрет картезианца",
    "year": "1446",
    "medium": [
      "масло на дубовой доске",
      "Oil on oak"
    ],
    "size": "29.2 × 21.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.7.19",
      "url": "https://www.metmuseum.org/art/collection/search/435896",
      "provenance": [
        "Собрание Жюля Бейча, 1949.",
        "The Jules Bache Collection, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 605",
      "titleRu": "Зал 605",
      "url": "https://www.metmuseum.org/art/collection/search/435896",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Муха на нижнем крае помогает отличить портрет. И насекомое, и рама, на которой оно сидит, написаны красками. Живописная поверхность 29,2 × 18,7 см.",
      "The fly at the lower edge is a clue to this portrait. Both the insect and the frame on which it rests are painted. Painted surface 29.2 × 18.7 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435896.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435896",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435908",
    "artist": "Claude Lorrain (Claude Gellée)",
    "artistRu": "Клод Лоррен",
    "title": "The Trojan Women Setting Fire to Their Fleet",
    "titleRu": "Троянки поджигают свой флот",
    "year": "ca. 1643",
    "yearRu": "около 1643",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "105.1 × 152.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "55.119",
      "url": "https://www.metmuseum.org/art/collection/search/435908",
      "provenance": [
        "Фонд Флетчера, 1955.",
        "Fletcher Fund, 1955."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 623",
      "titleRu": "Зал 623",
      "url": "https://www.metmuseum.org/art/collection/search/435908",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Троянки поджигают корабли в надежде положить конец скитаниям. Найдите в пейзаже источник дыма.",
      "The women of Troy set their ships alight to end their wanderings. Trace the smoke to its source in the landscape."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435908.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435908",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435962",
    "artist": "Camille Corot",
    "artistRu": "Камиль Коро",
    "title": "Hagar in the Wilderness",
    "titleRu": "Агарь в пустыне",
    "year": "1835",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "180.3 × 270.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "38.64",
      "url": "https://www.metmuseum.org/art/collection/search/435962",
      "provenance": [
        "Фонд Роджерса, 1938.",
        "Rogers Fund, 1938."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 802",
      "titleRu": "Зал 802",
      "url": "https://www.metmuseum.org/art/collection/search/435962",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Для библейской пустыни Коро использовал и этюды, сделанные с натуры во французской глубинке.",
      "Studies from the French countryside helped Corot construct the wilderness of this biblical scene."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435962.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435962",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-435984",
    "artist": "Camille Corot",
    "artistRu": "Камиль Коро",
    "title": "Sibylle",
    "titleRu": "Сивилла",
    "year": "ca. 1870",
    "yearRu": "около 1870",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "81.9 × 64.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.565",
      "url": "https://www.metmuseum.org/art/collection/search/435984",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 809",
      "titleRu": "Зал 809",
      "url": "https://www.metmuseum.org/art/collection/search/435984",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей сопоставляет позу модели с «Портретом Биндо Альтовити» Рафаэля. Во времена Коро его считали автопортретом.",
      "The Met compares the pose with Raphael’s portrait of Bindo Altoviti, regarded in Corot’s day as a self-portrait."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-435984.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/435984",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436037",
    "artist": "Lucas Cranach the Elder",
    "artistRu": "Лукас Кранах Старший",
    "title": "The Judgment of Paris",
    "titleRu": "Суд Париса",
    "year": "ca. 1528",
    "yearRu": "около 1528",
    "medium": [
      "масло на буковой доске",
      "Oil on beech"
    ],
    "size": "101.9 × 71.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "28.221",
      "url": "https://www.metmuseum.org/art/collection/search/436037",
      "provenance": [
        "Фонд Роджерса, 1928.",
        "Rogers Fund, 1928."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Masterpieces of Fifty Centuries",
      "titleRu": "Шедевры пятидесяти веков",
      "url": "https://www.metmuseum.org/art/collection/search/436037",
      "from": "1970-11-14",
      "to": "1971-06-01"
    },
    "note": [
      "Мастерская Кранаха неоднократно обращалась к этому сюжету. В нью-йоркской записи указаны буковая доска и высота 101,9 см.",
      "Cranach’s workshop returned repeatedly to this subject. The New York record specifies a beech panel 101.9 cm high."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436037.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436037",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436095",
    "artist": "Honoré Daumier",
    "artistRu": "Оноре Домье",
    "title": "The Third-Class Carriage",
    "titleRu": "Вагон третьего класса",
    "year": "1864",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "65.4 × 90.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.129",
      "url": "https://www.metmuseum.org/art/collection/search/436095",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 812",
      "titleRu": "Зал 812",
      "url": "https://www.metmuseum.org/art/collection/search/436095",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "К теме пассажиров третьего класса Домье обратился в литографии примерно за десять лет до этого холста.",
      "Daumier had explored third-class rail travel in a lithograph about a decade before this canvas."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436095.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436095",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436101",
    "artist": "Gerard David",
    "artistRu": "Герард Давид",
    "title": "The Rest on the Flight into Egypt",
    "titleRu": "Отдых на пути в Египет",
    "year": "ca. 1512–15",
    "yearRu": "около 1512–15",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "53.3 × 39.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.7.21",
      "url": "https://www.metmuseum.org/art/collection/search/436101",
      "provenance": [
        "Собрание Жюля Бейча, 1949.",
        "The Jules Bache Collection, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 605",
      "titleRu": "Зал 605",
      "url": "https://www.metmuseum.org/art/collection/search/436101",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Святое семейство изображено дважды. На заднем плане путники ещё выходят из леса, а на переднем уже отдыхают.",
      "The Holy Family appears twice. The travellers emerge from the forest in the distance and pause to rest in the foreground."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436101.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436101",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436105",
    "artist": "Jacques Louis David",
    "artistRu": "Жак Луи Давид",
    "title": "The Death of Socrates",
    "titleRu": "Смерть Сократа",
    "year": "1787",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "129.5 × 196.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "31.45",
      "url": "https://www.metmuseum.org/art/collection/search/436105",
      "provenance": [
        "Коллекция Кэтрин Лориллард Вулф, фонд Вулф, 1931.",
        "Catharine Lorillard Wolfe Collection, Wolfe Fund, 1931."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 634",
      "titleRu": "Зал 634",
      "url": "https://www.metmuseum.org/art/collection/search/436105",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Найдите руку, протягивающую чашу. Сопоставьте её движение с жестом другой, поднятой руки Сократа.",
      "Find the hand offering the cup. Compare its direction with the gesture of Socrates’ raised hand."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436105.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436105",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436106",
    "artist": "Jacques Louis David",
    "artistRu": "Жак Луи Давид",
    "title": "Antoine Laurent Lavoisier (1743–1794) and Marie Anne Lavoisier (Marie Anne Pierrette Paulze, 1758–1836)",
    "titleRu": "Антуан Лоран Лавуазье (1743–1794) и Мари Анн Лавуазье (Мари Анн Пьеретта Польц, 1758–1836)",
    "year": "1788",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "259.7 × 194.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1977.10",
      "url": "https://www.metmuseum.org/art/collection/search/436106",
      "provenance": [
        "Приобретение на средства супругов Райтсман в честь Эверетта Фэи, 1977.",
        "Purchase, Mr. and Mrs. Charles Wrightsman Gift, in honor of Everett Fahy, 1977."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 633",
      "titleRu": "Зал 633",
      "url": "https://www.metmuseum.org/art/collection/search/436106",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Исследование красочного слоя показало, что в первой версии портрета научных приборов не было.",
      "Technical analysis revealed that the scientific instruments were absent from the first version of the portrait."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436106.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436106",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436121",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "A Woman Seated beside a Vase of Flowers (Madame Paul Valpinçon?)",
    "titleRu": "Женщина, сидящая у вазы с цветами (мадам Поль Вальпенсон?)",
    "year": "1865",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "73.7 × 92.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.128",
      "url": "https://www.metmuseum.org/art/collection/search/436121",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436123"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 810",
      "titleRu": "Зал 810",
      "url": "https://www.metmuseum.org/art/collection/search/436121",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Личность модели остаётся под вопросом. Обратите внимание, сколько места Дега отдал букету и как далеко сдвинул портрет к краю.",
      "The sitter’s identity remains uncertain. Notice how much space Degas gave the bouquet and how far he pushed the figure to the edge."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436121.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436121",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436244",
    "artist": "Albrecht Dürer",
    "artistRu": "Альбрехт Дюрер",
    "title": "Virgin and Child with Saint Anne",
    "titleRu": "Мадонна с Младенцем и святой Анной",
    "year": "probably 1519",
    "yearRu": "вероятно, 1519",
    "medium": [
      "масло на липовой доске",
      "Oil on linden"
    ],
    "size": "60 × 49.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.633",
      "url": "https://www.metmuseum.org/art/collection/search/436244",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 607",
      "titleRu": "Зал 607",
      "url": "https://www.metmuseum.org/art/collection/search/436244",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей указывает 1519 год как вероятную дату. Основа этой работы Дюрера — липовая доска.",
      "The museum gives 1519 as a probable date. Dürer painted this work on a linden panel."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436244.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436244",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436253",
    "artist": "Anthony van Dyck",
    "artistRu": "Антонис ван Дейк",
    "title": "Lucas van Uffel (died 1637)",
    "titleRu": "Лукас ван Уффел (ум. 1637)",
    "year": "ca. 1622",
    "yearRu": "около 1622",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "124.5 × 100.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.619",
      "url": "https://www.metmuseum.org/art/collection/search/436253",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 618",
      "titleRu": "Зал 618",
      "url": "https://www.metmuseum.org/art/collection/search/436253",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Фламандский купец позировал в Венеции. Найдите чертёжный инструмент, блокфлейту и смычок виолы да гамба.",
      "The Flemish merchant sat for Van Dyck in Venice. Find a drawing instrument, a recorder and a viola da gamba bow."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436253.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436253",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436323",
    "artist": "Jean Honoré Fragonard",
    "artistRu": "Жан Оноре Фрагонар",
    "title": "Marie Emilie Coignet de Courson (1716–1806) with a Dog",
    "titleRu": "Мари Эмили Куанье де Курсон (1716–1806) с собакой",
    "year": "ca. 1769",
    "yearRu": "около 1769",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "81.3 × 65.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "37.118",
      "url": "https://www.metmuseum.org/art/collection/search/436323",
      "provenance": [
        "Фонд Флетчера, 1937.",
        "Fletcher Fund, 1937."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 631",
      "titleRu": "Зал 631",
      "url": "https://www.metmuseum.org/art/collection/search/436323",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Рассмотрите белый воротник. Фрагонар процарапал линии по ещё влажной краске.",
      "Look closely at the white ruff. Fragonard incised lines into paint that was still wet."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436323.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436323",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436440",
    "artist": "Thomas Gainsborough",
    "artistRu": "Томас Гейнсборо",
    "title": "Cottage Children (The Wood Gatherers)",
    "titleRu": "Деревенские дети (Собиратели хвороста)",
    "year": "1787",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "147.6 × 120.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "50.145.17",
      "url": "https://www.metmuseum.org/art/collection/search/436440",
      "provenance": [
        "Завещание Мэри Стиллман Харкнесс, 1950.",
        "Bequest of Mary Stillman Harkness, 1950."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 628",
      "titleRu": "Зал 628",
      "url": "https://www.metmuseum.org/art/collection/search/436440",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Трое детей в деревенской одежде принадлежат к популярной в XVIII веке традиции идеализированных сельских сцен.",
      "The three children belong to an eighteenth-century tradition of idealised rural scenes known as fancy pictures."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436440.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436440",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436504",
    "artist": "Giotto di Bondone",
    "artistRu": "Джотто ди Бондоне",
    "title": "The Adoration of the Magi",
    "titleRu": "Поклонение волхвов",
    "year": "possibly ca. 1320",
    "yearRu": "возможно, около 1320",
    "medium": [
      "темпера по золотому фону на дереве",
      "Tempera on wood, gold ground"
    ],
    "size": "45.1 × 43.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "11.126.1",
      "url": "https://www.metmuseum.org/art/collection/search/436504",
      "provenance": [
        "Фонд Джона Стюарта Кеннеди, 1911.",
        "John Stewart Kennedy Fund, 1911."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 601",
      "titleRu": "Зал 601",
      "url": "https://www.metmuseum.org/art/collection/search/436504",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Одна из семи сцен жизни Христа. По балкам хлева можно понять, что зритель смотрит немного снизу.",
      "One of seven scenes from the life of Christ. The beams of the stable show that the viewer is looking slightly upwards."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436504.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436504",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436528",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Irises",
    "titleRu": "Ирисы",
    "year": "1890",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "73.7 × 92.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "58.187",
      "url": "https://www.metmuseum.org/art/collection/search/436528",
      "provenance": [
        "Дар Адель Р. Леви, 1958.",
        "Gift of Adele R. Levy, 1958."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Costume Art",
      "titleRu": "Искусство костюма",
      "url": "https://www.metmuseum.org/exhibitions/costume-art",
      "from": "2026-05-10",
      "to": "2027-01-10",
      "extraUrl": "https://www.metmuseum.org/exhibitions/costume-art/exhibition-objects"
    },
    "note": [
      "В мае 1890 года в Сен-Реми ван Гог написал четыре букета, два с розами и два с ирисами. Здесь холст горизонтальный.",
      "Van Gogh painted four bouquets at Saint-Rémy in May 1890, two of roses and two of irises. This canvas is horizontal."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436528.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436528",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436532",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Self-Portrait with a Straw Hat (obverse: The Potato Peeler)",
    "titleRu": "Автопортрет в соломенной шляпе (лицевая сторона — «Чистильщик картофеля»)",
    "year": "1887",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "40.6 × 31.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "67.187.70a",
      "url": "https://www.metmuseum.org/art/collection/search/436532",
      "provenance": [
        "Завещание Аделаиды Милтон де Гроот, 1967.",
        "Bequest of Miss Adelaide Milton de Groot (1876-1967), 1967."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 825",
      "titleRu": "Зал 825",
      "url": "https://www.metmuseum.org/art/collection/search/436532",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Холст расписан с обеих сторон. Музей обозначает автопортрет как оборот другой картины.",
      "Van Gogh painted both sides of this canvas. The museum places the self-portrait on the reverse of another painting."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436532.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436532",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436535",
    "artist": "Vincent van Gogh",
    "artistRu": "Винсент ван Гог",
    "title": "Wheat Field with Cypresses",
    "titleRu": "Пшеничное поле с кипарисами",
    "year": "1889",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "73.2 × 93.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1993.132",
      "url": "https://www.metmuseum.org/art/collection/search/436535",
      "provenance": [
        "Приобретение на средства Фонда Анненберга, 1993.",
        "Purchase, The Annenberg Foundation Gift, 1993."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 822",
      "titleRu": "Зал 822",
      "url": "https://www.metmuseum.org/art/collection/search/436535",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "С этой горизонтальной композицией связаны два сентябрьских повторения. Вертикальные «Кипарисы» в том же музее имеют другой номер — 49.30.",
      "Two September studio versions follow this horizontal composition. The Met’s vertical Cypresses carries a different accession number, 49.30."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436535.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436535",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436545",
    "artist": "Goya (Francisco de Goya y Lucientes)",
    "artistRu": "Франсиско Гойя",
    "title": "Manuel Osorio Manrique de Zuñiga (1784–1792)",
    "titleRu": "Мануэль Осорио Манрике де Суньига (1784–1792)",
    "year": "1787–88",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "127 × 101.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.7.41",
      "url": "https://www.metmuseum.org/art/collection/search/436545",
      "provenance": [
        "Собрание Жюля Бейча, 1949.",
        "The Jules Bache Collection, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 641",
      "titleRu": "Зал 641",
      "url": "https://www.metmuseum.org/art/collection/search/436545",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Ищите подпись художника в клюве сороки. На визитную карточку вместе с птицей смотрят три кошки.",
      "Look for Goya’s signature on the visiting card held in the magpie’s beak. Three cats are watching the bird."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436545.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436545",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436573",
    "artist": "El Greco (Domenikos Theotokopoulos)",
    "artistRu": "Эль Греко",
    "title": "Cardinal Fernando Niño de Guevara (1541–1609)",
    "titleRu": "Кардинал Фернандо Ниньо де Гевара (1541–1609)",
    "year": "ca. 1600",
    "yearRu": "около 1600",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "170.8 × 108 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.5",
      "url": "https://www.metmuseum.org/art/collection/search/436573",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 619",
      "titleRu": "Зал 619",
      "url": "https://www.metmuseum.org/art/collection/search/436573",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей связывает портрет с пребыванием кардинала в Толедо весной 1600 года. Дата остаётся приблизительной.",
      "The Met links the portrait to the cardinal’s stay in Toledo in spring 1600. The date remains approximate."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436573.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436573",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436575",
    "artist": "El Greco (Domenikos Theotokopoulos)",
    "artistRu": "Эль Греко",
    "title": "View of Toledo",
    "titleRu": "Вид Толедо",
    "year": "ca. 1599–1600",
    "yearRu": "около 1599–1600",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "121.3 × 108.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.6",
      "url": "https://www.metmuseum.org/art/collection/search/436575",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "El Greco in New York",
      "titleRu": "Эль Греко в Нью-Йорке",
      "url": "https://www.metmuseum.org/exhibitions/listings/2014/el-greco",
      "from": "2014-11-04",
      "to": "2015-02-01",
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436575"
    },
    "note": [
      "В 1908 году Райнер Мария Рильке увидел этот пейзаж в Париже и описал его свет в письме Огюсту Родену. Афиша даёт около 1598–1599, карточка собрания — около 1599–1600. Номер 29.100.6 совпадает.",
      "Rainer Maria Rilke saw this landscape in Paris in 1908 and described its light in a letter to Auguste Rodin. The exhibition page dates the work to about 1598–99, the collection to about 1599–1600. Both give 29.100.6."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436575.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436575",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436579",
    "artist": "Jean-Baptiste Greuze",
    "artistRu": "Жан-Батист Грёз",
    "title": "Broken Eggs",
    "titleRu": "Разбитые яйца",
    "year": "1756",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "73 × 94 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "20.155.8",
      "url": "https://www.metmuseum.org/art/collection/search/436579",
      "provenance": [
        "Завещание Уильяма К. Вандербильта, 1920.",
        "Bequest of William K. Vanderbilt, 1920."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 631",
      "titleRu": "Зал 631",
      "url": "https://www.metmuseum.org/art/collection/search/436579",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Картину написали в 1756 году. Отклик на позу служанки, приведённый в музейном каталоге, относится к Салону следующего года.",
      "The canvas dates to 1756. The critic’s comments about the maid’s pose cited by the Met belong to the following year’s Salon."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436579.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436579",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436603",
    "artist": "Guercino (Giovanni Francesco Barbieri)",
    "artistRu": "Гверчино",
    "title": "Samson Captured by the Philistines",
    "titleRu": "Самсон, схваченный филистимлянами",
    "year": "1619",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "191.1 × 236.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1984.459.2",
      "url": "https://www.metmuseum.org/art/collection/search/436603",
      "provenance": [
        "Дар супругов Райтсман, 1984.",
        "Gift of Mr. and Mrs. Charles Wrightsman, 1984."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 620",
      "titleRu": "Зал 620",
      "url": "https://www.metmuseum.org/art/collection/search/436603",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Сцена начинается уже после того, как Далила срезала волосы Самсона. Проследите, как связанные руки меняют силуэт героя.",
      "The scene comes after Delilah has cut Samson’s hair. Trace how the bound arms shape the hero’s silhouette."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436603.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436603",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436622",
    "artist": "Frans Hals",
    "artistRu": "Франс Халс",
    "title": "Merrymakers at Shrovetide",
    "titleRu": "Гуляки на масленице",
    "year": "ca. 1616–17",
    "yearRu": "около 1616–17",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "131.4 × 99.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.605",
      "url": "https://www.metmuseum.org/art/collection/search/436622",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 637",
      "titleRu": "Зал 637",
      "url": "https://www.metmuseum.org/art/collection/search/436622",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "На масленицу в Нидерландах гильдии живописцев устраивали спектакли. Музей находит среди пирующих двух постоянных персонажей этих представлений.",
      "Painters’ guilds in the Netherlands staged plays at Shrovetide. The Met identifies two stock characters from those performances among the revellers."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436622.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436622",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436819",
    "artist": "Gustav Klimt",
    "artistRu": "Густав Климт",
    "title": "Mäda Primavesi (1903–2000)",
    "titleRu": "Меда Примавези (1903–2000)",
    "year": "1912–13",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "149.9 × 110.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "64.148",
      "url": "https://www.metmuseum.org/art/collection/search/436819",
      "provenance": [
        "Дар Андре и Клары Мертенс в память о матери Клары, Дженни Пулитцер Штайнер, 1964.",
        "Gift of André and Clara Mertens, in memory of her mother, Jenny Pulitzer Steiner, 1964."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 800",
      "titleRu": "Зал 800",
      "url": "https://www.metmuseum.org/art/collection/search/436819",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Девятилетняя модель запомнила, как Климт перебирал варианты позы, костюма и окружения в многочисленных набросках.",
      "The nine-year-old sitter remembered Klimt testing poses, settings and outfits in numerous sketches."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436819.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436819",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436838",
    "artist": "Georges de La Tour",
    "artistRu": "Жорж де Латур",
    "title": "The Fortune-Teller",
    "titleRu": "Гадалка",
    "year": "probably 1630s",
    "yearRu": "вероятно, 1630-е",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "101.9 × 123.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "60.30",
      "url": "https://www.metmuseum.org/art/collection/search/436838",
      "provenance": [
        "Фонд Роджерса, 1960.",
        "Rogers Fund, 1960."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436839"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 622",
      "titleRu": "Зал 622",
      "url": "https://www.metmuseum.org/art/collection/search/436838",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Сначала проследите за взглядами участников, затем за их руками. Эти две цепочки жестов ведут к разным деталям сцены.",
      "Follow the figures’ eyes first, then their hands. The two sequences point to different parts of the scene."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436838.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436838",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436839",
    "artist": "Georges de La Tour",
    "artistRu": "Жорж де Латур",
    "title": "The Penitent Magdalen",
    "titleRu": "Кающаяся Магдалина",
    "year": "ca. 1640",
    "yearRu": "около 1640",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "133.4 × 102.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1978.517",
      "url": "https://www.metmuseum.org/art/collection/search/436839",
      "provenance": [
        "Дар супругов Райтсман, 1978.",
        "Gift of Mr. and Mrs. Charles Wrightsman, 1978."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436838"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 622",
      "titleRu": "Зал 622",
      "url": "https://www.metmuseum.org/art/collection/search/436839",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Свет свечи задаёт границу между освещёнными плоскостями и почти сплошной темнотой. Найдите самое яркое отражение.",
      "Candlelight separates the illuminated planes from near-total darkness. Look for the brightest reflection."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436839.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436839",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436840",
    "artist": "Adélaïde Labille-Guiard",
    "artistRu": "Аделаида Лабиль-Гиар",
    "title": "Self-Portrait with Two Pupils, Marie Gabrielle Capet (1761–1818) and Marie Marguerite Carraux de Rosemond (1765–1788)",
    "titleRu": "Автопортрет с двумя ученицами, Мари Габриель Капе (1761–1818) и Мари Маргерит Карро де Розмон (1765–1788)",
    "year": "1785",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "210.8 × 151.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "53.225.5",
      "url": "https://www.metmuseum.org/art/collection/search/436840",
      "provenance": [
        "Дар Джулии А. Бервинд, 1953.",
        "Gift of Julia A. Berwind, 1953."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 632",
      "titleRu": "Зал 632",
      "url": "https://www.metmuseum.org/art/collection/search/436840",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Художница ввела в автопортрет двух учениц спустя два года после приёма во французскую Королевскую академию.",
      "The painter included two of her students in this self-portrait two years after her admission to the French Royal Academy."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436840.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436840",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436851",
    "artist": "Sir Thomas Lawrence",
    "artistRu": "Томас Лоуренс",
    "title": "Elizabeth Farren (born about 1759, died 1829), Later Countess of Derby",
    "titleRu": "Элизабет Фаррен (около 1759–1829), впоследствии графиня Дерби",
    "year": "1790",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "238.8 × 146.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "50.135.5",
      "url": "https://www.metmuseum.org/art/collection/search/436851",
      "provenance": [
        "Завещание Эдварда С. Харкнесса, 1940.",
        "Bequest of Edward S. Harkness, 1940."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 628",
      "titleRu": "Зал 628",
      "url": "https://www.metmuseum.org/art/collection/search/436851",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Ирландская актриса дебютировала на лондонской сцене в 1777 году. В момент написания портрета она ещё играла в комедиях.",
      "The Irish actress made her London debut in 1777. At the time of this portrait she was still performing in comedies."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436851.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436851",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436892",
    "artist": "Filippino Lippi",
    "artistRu": "Филиппино Липпи",
    "title": "Madonna and Child",
    "titleRu": "Мадонна с Младенцем",
    "year": "ca. 1483–84",
    "yearRu": "около 1483–84",
    "medium": [
      "темпера, масло и золото на дереве",
      "Tempera, oil, and gold on wood"
    ],
    "size": "81.3 × 59.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.7.10",
      "url": "https://www.metmuseum.org/art/collection/search/436892",
      "provenance": [
        "Собрание Жюля Бейча, 1949.",
        "The Jules Bache Collection, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 604",
      "titleRu": "Зал 604",
      "url": "https://www.metmuseum.org/art/collection/search/436892",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "За окном видна аркада. Найдите на ней три полумесяца, гербовый знак флорентийского банкира Филиппо Строцци.",
      "Find the three crescents on the arcade beyond the window. They are the heraldic device of Florentine banker Filippo Strozzi."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436892.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436892",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436896",
    "artist": "Fra Filippo Lippi",
    "artistRu": "Фра Филиппо Липпи",
    "title": "Portrait of a Woman with a Man at a Casement",
    "titleRu": "Портрет женщины и мужчины у окна",
    "year": "ca. 1440",
    "yearRu": "около 1440",
    "medium": [
      "темпера на дереве",
      "Tempera on wood"
    ],
    "size": "64.1 × 41.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "89.15.19",
      "url": "https://www.metmuseum.org/art/collection/search/436896",
      "provenance": [
        "Собрание Маркуанда, дар Генри Г. Маркуанда, 1889.",
        "Marquand Collection, Gift of Henry G. Marquand, 1889."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 602",
      "titleRu": "Зал 602",
      "url": "https://www.metmuseum.org/art/collection/search/436896",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Рассмотрите рукав женщины. Вышитые буквы складываются в слово «lealta», означающее верность.",
      "Study the woman’s sleeve. The embroidered letters spell “lealta”, meaning fidelity."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436896.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436896",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436944",
    "artist": "Edouard Manet",
    "artistRu": "Эдуард Мане",
    "title": "The Spanish Singer",
    "titleRu": "Испанский певец",
    "year": "1860",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "147.3 × 114.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "49.58.2",
      "url": "https://www.metmuseum.org/art/collection/search/436944",
      "provenance": [
        "Дар Уильяма Чёрча Осборна, 1949.",
        "Gift of William Church Osborn, 1949."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 810",
      "titleRu": "Зал 810",
      "url": "https://www.metmuseum.org/art/collection/search/436944",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "На Парижском салоне 1861 года эта студийная постановка принесла Мане первый успех и у публики, и у критики.",
      "At the Paris Salon of 1861 this studio composition brought Manet his first success with both the public and critics."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436944.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436944",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436947",
    "artist": "Edouard Manet",
    "artistRu": "Эдуард Мане",
    "title": "Boating",
    "titleRu": "В лодке",
    "year": "1874",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "97.2 × 130.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.115",
      "url": "https://www.metmuseum.org/art/collection/search/436947",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 818",
      "titleRu": "Зал 818",
      "url": "https://www.metmuseum.org/art/collection/search/436947",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Мане написал сцену в Аржантёе летом 1874 года. Сравните диагонали лодки с плоскими пятнами цвета в японских гравюрах.",
      "Manet painted the scene at Argenteuil in summer 1874. Compare the boat’s diagonals and broad areas of colour with Japanese prints."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436947.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436947",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436964",
    "artist": "Edouard Manet",
    "artistRu": "Эдуард Мане",
    "title": "Young Lady in 1866",
    "titleRu": "Молодая дама в 1866 году",
    "year": "1866",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "185.1 × 128.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "89.21.3",
      "url": "https://www.metmuseum.org/art/collection/search/436964",
      "provenance": [
        "Дар Эрвина Дэвиса, 1889.",
        "Gift of Erwin Davis, 1889."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 810",
      "titleRu": "Зал 810",
      "url": "https://www.metmuseum.org/art/collection/search/436964",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Викторина Мёран позировала Мане и для «Олимпии». На этом портрете ищите блеск шёлкового пеньюара.",
      "Victorine Meurent also modelled for Manet’s Olympia. Here, look for the sheen of her silk dressing gown."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436964.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436964",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436966",
    "artist": "Andrea Mantegna",
    "artistRu": "Андреа Мантенья",
    "title": "The Adoration of the Shepherds",
    "titleRu": "Поклонение пастухов",
    "year": "shortly after 1450",
    "yearRu": "вскоре после 1450",
    "medium": [
      "темпера, перенос с дерева на холст",
      "Tempera on canvas, transferred from wood"
    ],
    "size": "40 × 55.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "32.130.2",
      "url": "https://www.metmuseum.org/art/collection/search/436966",
      "provenance": [
        "Приобретение на средства анонимного дарителя, 1932.",
        "Purchase, Anonymous Gift, 1932."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 606",
      "titleRu": "Зал 606",
      "url": "https://www.metmuseum.org/art/collection/search/436966",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В верхнем правом углу ангелы только сообщают пастухам весть о Рождестве. Внизу те уже пришли к Младенцу. Живописная поверхность 37,8 × 53,3 см.",
      "At upper right the angels are still announcing the birth to the shepherds. Below, the shepherds have already reached the child. Painted surface 37.8 × 53.3 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436966.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436966",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437053",
    "artist": "Luis Meléndez",
    "artistRu": "Луис Мелендес",
    "title": "The Afternoon Meal (La Merienda)",
    "titleRu": "Полдник (La Merienda)",
    "year": "ca. 1772",
    "yearRu": "около 1772",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "105.4 × 153.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1982.60.39",
      "url": "https://www.metmuseum.org/art/collection/search/437053",
      "provenance": [
        "Собрание Джека и Белль Лински, 1982.",
        "The Jack and Belle Linsky Collection, 1982."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 641",
      "titleRu": "Зал 641",
      "url": "https://www.metmuseum.org/art/collection/search/437053",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Картина относится ко времени заказа сорока четырёх натюрмортов для дворца в Аранхуэсе. Её ширина превышает полтора метра.",
      "The painting dates to the period of a commission for forty-four still lifes for the palace at Aranjuez. It exceeds a metre and a half in width."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437053.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437053",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437097",
    "artist": "Jean-François Millet",
    "artistRu": "Жан-Франсуа Милле",
    "title": "Haystacks: Autumn",
    "titleRu": "Стога. Осень",
    "year": "ca. 1874",
    "yearRu": "около 1874",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "85.1 × 110.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "60.71.12",
      "url": "https://www.metmuseum.org/art/collection/search/437097",
      "provenance": [
        "Завещание Лиллиан С. Тимкен, 1959.",
        "Bequest of Lillian S. Timken, 1959."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/435809"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 802",
      "titleRu": "Зал 802",
      "url": "https://www.metmuseum.org/art/collection/search/437097",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Фредерик Гартман заказал серию времён года в 1868 году. Здесь жатва уже закончена и в поле остались овцы.",
      "Frédéric Hartmann commissioned a cycle of the seasons in 1868. Here the harvest is over and sheep remain in the field."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437097.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437097",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437127",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Bridge over a Pond of Water Lilies",
    "titleRu": "Мост над прудом с кувшинками",
    "year": "1899",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "92.7 × 73.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.113",
      "url": "https://www.metmuseum.org/art/collection/search/437127",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 819",
      "titleRu": "Зал 819",
      "url": "https://www.metmuseum.org/art/collection/search/437127",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В 1899 году Моне начал серию из восемнадцати видов деревянного мостика в Живерни. Нью-йоркская версия вытянута по вертикали.",
      "In 1899 Monet began a series of eighteen views of the wooden footbridge at Giverny. This New York version is vertical."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-437131",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "The Bodmer Oak, Fontainebleau Forest",
    "titleRu": "Дуб Бодмера в лесу Фонтенбло",
    "year": "1865",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "96.2 × 129.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "64.210",
      "url": "https://www.metmuseum.org/art/collection/search/437131",
      "provenance": [
        "Обмен с использованием дара Сэма Зальца и завещания Джулии У. Эммонс, 1964.",
        "Gift of Sam Salz and Bequest of Julia W. Emmons, by exchange, 1964."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 818",
      "titleRu": "Зал 818",
      "url": "https://www.metmuseum.org/art/collection/search/437131",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Дерево назвали в честь швейцарского художника Карла Бодмера. Он показал свой вид дуба в Салоне за пятнадцать лет до работы Моне.",
      "The tree took its name from Swiss artist Karl Bodmer. His painting of the oak appeared at the Salon fifteen years before Monet’s version."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-437133",
    "artist": "Claude Monet",
    "artistRu": "Клод Моне",
    "title": "Garden at Sainte-Adresse",
    "titleRu": "Сад в Сент-Адрессе",
    "year": "1867",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "98.1 × 129.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "67.241",
      "url": "https://www.metmuseum.org/art/collection/search/437133",
      "provenance": [
        "Приобретение за счёт взносов, даров и завещаний друзей музея, 1967.",
        "Purchase, special contributions and funds given or bequeathed by friends of the Museum, 1967."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 818",
      "titleRu": "Зал 818",
      "url": "https://www.metmuseum.org/art/collection/search/437133",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Летом 1867 года художник привлёк к работе родных. Отец Моне сидит в панаме на террасе.",
      "Monet enlisted his family as models in the summer of 1867. His father sits on the terrace wearing a Panama hat."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-437153",
    "artist": "Gustave Moreau",
    "artistRu": "Гюстав Моро",
    "title": "Oedipus and the Sphinx",
    "titleRu": "Эдип и Сфинкс",
    "year": "1864",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "206.4 × 104.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "21.134.1",
      "url": "https://www.metmuseum.org/art/collection/search/437153",
      "provenance": [
        "Завещание Уильяма Х. Херримана, 1920.",
        "Bequest of William H. Herriman, 1920."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 800",
      "titleRu": "Зал 800",
      "url": "https://www.metmuseum.org/art/collection/search/437153",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "У ног Эдипа и Сфинкса ищите останки тех, кто прежде пытался отгадать загадку.",
      "Look at the feet of Oedipus and the Sphinx for the remains of earlier travellers who failed to solve the riddle."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437153.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437153",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437160",
    "artist": "Berthe Morisot",
    "artistRu": "Берта Моризо",
    "title": "Young Woman Seated on a Sofa",
    "titleRu": "Молодая женщина на диване",
    "year": "ca. 1879",
    "yearRu": "около 1879",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "80.6 × 99.7 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1992.103.2",
      "url": "https://www.metmuseum.org/art/collection/search/437160",
      "provenance": [
        "Дар супругов Диллон, 1992.",
        "Gift of Mr. and Mrs. Douglas Dillon, 1992."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 824",
      "titleRu": "Зал 824",
      "url": "https://www.metmuseum.org/art/collection/search/437160",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Модель позировала в парижской квартире художницы. Музей датирует холст приблизительно 1879 годом.",
      "The model sat in the painter’s Paris apartment. The Met dates the canvas to about 1879."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-437299",
    "artist": "Camille Pissarro",
    "artistRu": "Камиль Писсарро",
    "title": "Jalais Hill, Pontoise",
    "titleRu": "Холм Жале, Понтуаз",
    "year": "1867",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "87 × 114.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "51.30.2",
      "url": "https://www.metmuseum.org/art/collection/search/437299",
      "provenance": [
        "Завещание Уильяма Чёрча Осборна, 1951.",
        "Bequest of William Church Osborn, 1951."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Masterpieces of Fifty Centuries",
      "titleRu": "Шедевры пятидесяти веков",
      "url": "https://www.metmuseum.org/art/collection/search/437299",
      "from": "1970-11-14",
      "to": "1971-06-01"
    },
    "note": [
      "Вид Понтуаза удостоился восторженного отзыва Эмиля Золя. Текст музея позволяет найти картину в истории художественной критики писателя.",
      "Émile Zola praised this view of Pontoise. The museum’s account connects the canvas with the novelist’s work as an art critic."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437299.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437299",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437326",
    "artist": "Nicolas Poussin",
    "artistRu": "Никола Пуссен",
    "title": "Blind Orion Searching for the Rising Sun",
    "titleRu": "Слепой Орион в поисках восходящего солнца",
    "year": "1658",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "119.1 × 182.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "24.45.1",
      "url": "https://www.metmuseum.org/art/collection/search/437326",
      "provenance": [
        "Фонд Флетчера, 1924.",
        "Fletcher Fund, 1924."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 638",
      "titleRu": "Зал 638",
      "url": "https://www.metmuseum.org/art/collection/search/437326",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Проследите в пейзаже путь воды от земли к дождевым облакам. Именно эту деталь предлагает заметить музейный комментарий.",
      "Trace the passage of water from the earth into rain clouds. The museum’s interpretation draws attention to this cycle in the landscape."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437326.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437326",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437329",
    "artist": "Nicolas Poussin",
    "artistRu": "Никола Пуссен",
    "title": "The Abduction of the Sabine Women",
    "titleRu": "Похищение сабинянок",
    "year": "probably 1633–34",
    "yearRu": "вероятно, 1633–34",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "154.6 × 209.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "46.160",
      "url": "https://www.metmuseum.org/art/collection/search/437329",
      "provenance": [
        "Фонд Харриса Брисбена Дика, 1946.",
        "Harris Brisbane Dick Fund, 1946."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 623",
      "titleRu": "Зал 623",
      "url": "https://www.metmuseum.org/art/collection/search/437329",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Вглядитесь в силуэты застывших в движении групп. Некоторые фигуры Пуссен заимствовал из античной скульптуры.",
      "Trace the outlines of the groups suspended in motion. Poussin based several figures closely on ancient sculpture."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437329.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437329",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437344",
    "artist": "Pierre Puvis de Chavannes",
    "artistRu": "Пьер Пюви де Шаванн",
    "title": "The Shepherd's Song",
    "titleRu": "Песнь пастуха",
    "year": "1891",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "104.5 × 109.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "06.177",
      "url": "https://www.metmuseum.org/art/collection/search/437344",
      "provenance": [
        "Фонд Роджерса, 1906.",
        "Rogers Fund, 1906."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 800",
      "titleRu": "Зал 800",
      "url": "https://www.metmuseum.org/art/collection/search/437344",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Холст повторяет мотив росписи, которую художник выполнил для Музея изящных искусств в Лионе. Найдите пастуха со свирелью.",
      "The canvas adapts a mural the artist made for the Musée des Beaux-Arts in Lyon. Look for the shepherd playing a pipe."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437344.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437344",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437394",
    "artist": "Rembrandt (Rembrandt van Rijn)",
    "artistRu": "Рембрандт ван Рейн",
    "title": "Aristotle with a Bust of Homer",
    "titleRu": "Аристотель с бюстом Гомера",
    "year": "1653",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "143.5 × 136.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "61.198",
      "url": "https://www.metmuseum.org/art/collection/search/437394",
      "provenance": [
        "Приобретение за счёт взносов, даров и завещаний друзей музея, 1961.",
        "Purchase, special contributions and funds given or bequeathed by friends of the Museum, 1961."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 616",
      "titleRu": "Зал 616",
      "url": "https://www.metmuseum.org/art/collection/search/437394",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Положив ладонь на голову Гомера, философ соединяет две эпохи. Обратите внимание, как свет переходит с рукава на бюст.",
      "The philosopher’s hand on Homer’s head brings two eras together. Follow the light from the sleeve to the bust."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437394.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437394",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437397",
    "artist": "Rembrandt (Rembrandt van Rijn)",
    "artistRu": "Рембрандт ван Рейн",
    "title": "Self-Portrait",
    "titleRu": "Автопортрет",
    "year": "1660",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "80.3 × 67.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.618",
      "url": "https://www.metmuseum.org/art/collection/search/437397",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 616",
      "titleRu": "Зал 616",
      "url": "https://www.metmuseum.org/art/collection/search/437397",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "На этом автопортрете Рембрандту пятьдесят четыре года. Подойдите ближе, чтобы увидеть толщину красочного слоя на лице.",
      "Rembrandt was fifty-four in this self-portrait. Look closely at the thickness of the paint on his face."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437397.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437397",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437430",
    "artist": "Auguste Renoir",
    "artistRu": "Огюст Ренуар",
    "title": "By the Seashore",
    "titleRu": "У моря",
    "year": "1883",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "92.1 × 72.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.125",
      "url": "https://www.metmuseum.org/art/collection/search/437430",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 824",
      "titleRu": "Зал 824",
      "url": "https://www.metmuseum.org/art/collection/search/437430",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей допускает, что Ренуар усадил модель в плетёное кресло в мастерской, а вид пляжа написал по этюдам из Нормандии.",
      "The Met suggests Renoir posed the sitter in a wicker chair in his studio and drew on Normandy studies for the beach."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437430.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437430",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437447",
    "artist": "Sir Joshua Reynolds",
    "artistRu": "Джошуа Рейнолдс",
    "title": "Captain George K. H. Coussmaker (1759–1801)",
    "titleRu": "Капитан Джордж К. Х. Куссмейкер (1759–1801)",
    "year": "1782",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "238.1 × 145.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "20.155.3",
      "url": "https://www.metmuseum.org/art/collection/search/437447",
      "provenance": [
        "Завещание Уильяма К. Вандербильта, 1920.",
        "Bequest of William K. Vanderbilt, 1920."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 628",
      "titleRu": "Зал 628",
      "url": "https://www.metmuseum.org/art/collection/search/437447",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "С февраля по апрель 1782 года портрет потребовал двадцати одной встречи с капитаном. Его лошадь позировала до восьми раз.",
      "In 1782 Reynolds arranged twenty-one sittings with the captain and as many as eight with his horse."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437447.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437447",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437487",
    "artist": "Rogier van der Weyden",
    "artistRu": "Рогир ван дер Вейден",
    "title": "Francesco d'Este (born ca. 1429, died after 1486)",
    "titleRu": "Франческо д’Эсте (около 1429 — после 1486)",
    "year": "ca. 1460",
    "yearRu": "около 1460",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "31.8 × 22.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "32.100.43",
      "url": "https://www.metmuseum.org/art/collection/search/437487",
      "provenance": [
        "Собрание Фридсама, завещание Майкла Фридсама, 1931.",
        "The Friedsam Collection, Bequest of Michael Friedsam, 1931."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 605",
      "titleRu": "Зал 605",
      "url": "https://www.metmuseum.org/art/collection/search/437487",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В руках сына правителя Феррары видны молоток и кольцо. Музей осторожно связывает оба предмета с турнирными призами. Живописная поверхность 29,8 × 20,3 см.",
      "The son of the ruler of Ferrara holds a hammer and a ring. The Met suggests they may have been tournament prizes. Painted surface 29.8 × 20.3 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437487.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437487",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437490",
    "artist": "Hans Memling",
    "artistRu": "Ханс Мемлинг",
    "title": "The Annunciation",
    "titleRu": "Благовещение",
    "year": "ca. 1465–70",
    "yearRu": "около 1465–70",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "186.1 × 114.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "17.190.7",
      "url": "https://www.metmuseum.org/art/collection/search/437490",
      "provenance": [
        "Дар Джона Пирпонта Моргана, 1917.",
        "Gift of J. Pierpont Morgan, 1917."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 636",
      "titleRu": "Зал 636",
      "url": "https://www.metmuseum.org/art/collection/search/437490",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Найдите на ковре и витраже два соединённых ключа. Герб позволяет предположить, что заказчиком был Ферри де Клюньи.",
      "Find the paired keys on the carpet and in the stained glass. The coat of arms points to Ferry de Clugny as the likely patron."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437490.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437490",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437532",
    "artist": "Peter Paul Rubens",
    "artistRu": "Питер Пауль Рубенс",
    "title": "Rubens, Helena Fourment (1614–1673), and Their Son Frans (1633–1678)",
    "titleRu": "Рубенс, Елена Фоурмен (1614–1673) и их сын Франс (1633–1678)",
    "year": "ca. 1635",
    "yearRu": "около 1635",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "203.8 × 158.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1981.238",
      "url": "https://www.metmuseum.org/art/collection/search/437532",
      "provenance": [
        "Дар супругов Райтсман в честь сэра Джона Поупа-Хеннесси, 1981.",
        "Gift of Mr. and Mrs. Charles Wrightsman, in honor of Sir John Pope-Hennessy, 1981."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 618",
      "titleRu": "Зал 618",
      "url": "https://www.metmuseum.org/art/collection/search/437532",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Художник поместил семью в идеализированный сад своего антверпенского дома. Обратите внимание на ремень через грудь Рубенса.",
      "Rubens set his family in an idealised version of his garden in Antwerp. Look for the leather strap across his chest."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437532.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437532",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437549",
    "artist": "Jacob van Ruisdael",
    "artistRu": "Якоб ван Рёйсдал",
    "title": "Wheat Fields",
    "titleRu": "Пшеничные поля",
    "year": "ca. 1670",
    "yearRu": "около 1670",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "100 × 130.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "14.40.623",
      "url": "https://www.metmuseum.org/art/collection/search/437549",
      "provenance": [
        "Завещание Бенджамина Альтмана, 1913.",
        "Bequest of Benjamin Altman, 1913."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 615",
      "titleRu": "Зал 615",
      "url": "https://www.metmuseum.org/art/collection/search/437549",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей насчитывает двадцать семь сохранившихся видов полей Рёйсдала. На этом путник с котомкой идёт навстречу женщине.",
      "The Met counts twenty-seven surviving views of fields by Ruisdael. In this one a man carrying a pack approaches a woman."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437549.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437549",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437609",
    "artist": "Andrea del Sarto (Andrea d'Agnolo)",
    "artistRu": "Андреа дель Сарто",
    "title": "The Holy Family with the Young Saint John the Baptist",
    "titleRu": "Святое семейство с юным Иоанном Крестителем",
    "year": "ca. 1528",
    "yearRu": "около 1528",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "135.9 × 100.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "22.75",
      "url": "https://www.metmuseum.org/art/collection/search/437609",
      "provenance": [
        "Фонд Марии ДеВитт Джесуп, 1922.",
        "Maria DeWitt Jesup Fund, 1922."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 609",
      "titleRu": "Зал 609",
      "url": "https://www.metmuseum.org/art/collection/search/437609",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Проследите по рукам четырёх фигур, как маленький Иоанн передаёт Младенцу земной шар.",
      "Follow the hands of the four figures as the young John passes the globe to the Christ Child."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437609.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437609",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437654",
    "artist": "Georges Seurat",
    "artistRu": "Жорж Сёра",
    "title": "Circus Sideshow (Parade de cirque)",
    "titleRu": "Цирковое представление (Parade de cirque)",
    "year": "1887–88",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "99.7 × 149.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "61.101.17",
      "url": "https://www.metmuseum.org/art/collection/search/437654",
      "provenance": [
        "Завещание Стивена К. Кларка, 1960.",
        "Bequest of Stephen C. Clark, 1960."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 825",
      "titleRu": "Зал 825",
      "url": "https://www.metmuseum.org/art/collection/search/437654",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В 1888 году в Салоне независимых рядом с ночной уличной сценой Сёра выставил «Натурщиц», написанных в дневном свете.",
      "At the 1888 Salon des Indépendants Seurat exhibited this outdoor night scene alongside Models, an interior in daylight."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437654.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437654",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437658",
    "artist": "Georges Seurat",
    "artistRu": "Жорж Сёра",
    "title": "Study for \"A Sunday on La Grande Jatte\"",
    "titleRu": "Этюд к картине «Воскресный день на острове Гранд-Жатт»",
    "year": "1884",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "70.5 × 104.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "51.112.6",
      "url": "https://www.metmuseum.org/art/collection/search/437658",
      "provenance": [
        "Завещание Сэма А. Льюисона, 1951.",
        "Bequest of Sam A. Lewisohn, 1951."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Costume Art",
      "titleRu": "Искусство костюма",
      "url": "https://www.metmuseum.org/exhibitions/costume-art",
      "from": "2026-05-10",
      "to": "2027-01-10",
      "extraUrl": "https://www.metmuseum.org/exhibitions/costume-art/exhibition-objects"
    },
    "note": [
      "В Нью-Йорке хранится последний подготовительный этюд. Большое полотно принадлежит Чикагскому институту искусств.",
      "New York holds the final preparatory study. The monumental painting belongs to the Art Institute of Chicago."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437658.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437658",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437675",
    "artist": "Simone Martini",
    "artistRu": "Симоне Мартини",
    "title": "Saint Andrew",
    "titleRu": "Святой Андрей",
    "year": "ca. 1326",
    "yearRu": "около 1326",
    "medium": [
      "темпера по золотому фону на дереве",
      "Tempera on wood, gold ground"
    ],
    "size": "57.2 × 37.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "41.100.23",
      "url": "https://www.metmuseum.org/art/collection/search/437675",
      "provenance": [
        "Дар Джорджа Блюменталя, 1941.",
        "Gift of George Blumenthal, 1941."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Siena: The Rise of Painting, 1300–1350",
      "titleRu": "Сиена. Расцвет живописи, 1300–1350",
      "url": "https://www.metmuseum.org/exhibitions/siena-the-rise-of-painting-1300-1350",
      "from": "2024-10-13",
      "to": "2025-01-26",
      "extraUrl": "https://www.metmuseum.org/art/collection/search/437675"
    },
    "note": [
      "Эта доска была одной из пяти частей переносного алтаря. Его возможным заказчиком музей называет правительство Сиены.",
      "This panel came from a five-part portable altarpiece. The Met suggests that Siena’s governing body may have commissioned it."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437675.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437675",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437749",
    "artist": "Jan Steen",
    "artistRu": "Ян Стен",
    "title": "Merry Company on a Terrace",
    "titleRu": "Весёлая компания на террасе",
    "year": "ca. 1670",
    "yearRu": "около 1670",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "141 × 131.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "58.89",
      "url": "https://www.metmuseum.org/art/collection/search/437749",
      "provenance": [
        "Фонд Флетчера, 1958.",
        "Fletcher Fund, 1958."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 637",
      "titleRu": "Зал 637",
      "url": "https://www.metmuseum.org/art/collection/search/437749",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Жена художника смотрит на зрителя, держа пустой бокал. Сам Стен появляется среди гостей в шутовской шляпе.",
      "The painter’s wife looks at the viewer with an empty wineglass in hand. Steen joins the gathering in a comic hat."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437749.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437749",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437790",
    "artist": "Giovanni Battista Tiepolo",
    "artistRu": "Джованни Баттиста Тьеполо",
    "title": "Allegory of the Planets and Continents",
    "titleRu": "Аллегория планет и континентов",
    "year": "1752",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "185.4 × 139.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1977.1.3",
      "url": "https://www.metmuseum.org/art/collection/search/437790",
      "provenance": [
        "Дар супругов Райтсман, 1977.",
        "Gift of Mr. and Mrs. Charles Wrightsman, 1977."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 643",
      "titleRu": "Зал 643",
      "url": "https://www.metmuseum.org/art/collection/search/437790",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "20 апреля 1752 года Тьеполо показал князю-епископу Вюрцбурга этот эскиз будущего плафона над лестницей резиденции.",
      "On 20 April 1752 Tiepolo presented this design for the staircase ceiling of the Würzburg Residence to the prince-bishop."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437790.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437790",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437835",
    "artist": "Henri de Toulouse-Lautrec",
    "artistRu": "Анри де Тулуз-Лотрек",
    "title": "The Englishman (William Tom Warrener, 1861–1934) at the Moulin Rouge",
    "titleRu": "Англичанин (Уильям Том Уорренер, 1861–1934) в «Мулен Руж»",
    "year": "1892",
    "medium": [
      "масло на картоне",
      "Oil on cardboard"
    ],
    "size": "85.7 × 66 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "67.187.108",
      "url": "https://www.metmuseum.org/art/collection/search/437835",
      "provenance": [
        "Завещание Аделаиды Милтон де Гроот, 1967.",
        "Bequest of Miss Adelaide Milton de Groot (1876-1967), 1967."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 817",
      "titleRu": "Зал 817",
      "url": "https://www.metmuseum.org/art/collection/search/437835",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Мужчина в цилиндре — английский живописец и приятель Лотрека. Ночная сцена написана маслом на картоне.",
      "The man in the top hat is an English painter and friend of Lautrec. The artist painted this nightlife scene in oils on cardboard."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437835.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437835",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437854",
    "artist": "Joseph Mallord William Turner",
    "artistRu": "Уильям Тёрнер",
    "title": "Whalers",
    "titleRu": "Китобои",
    "year": "ca. 1845",
    "yearRu": "около 1845",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "91.8 × 122.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "96.29",
      "url": "https://www.metmuseum.org/art/collection/search/437854",
      "provenance": [
        "Коллекция Кэтрин Лориллард Вулф, фонд Вулф, 1896.",
        "Catharine Lorillard Wolfe Collection, Wolfe Fund, 1896."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 808",
      "titleRu": "Зал 808",
      "url": "https://www.metmuseum.org/art/collection/search/437854",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В 1845 году полотно показали в Королевской академии. Попробуйте разглядеть кита, которого в рецензии назвал Уильям Теккерей.",
      "The canvas appeared at the Royal Academy in 1845. Try to spot the whale that William Thackeray mentioned in his review."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437854.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437854",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437869",
    "artist": "Velázquez (Diego Rodríguez de Silva y Velázquez)",
    "artistRu": "Диего Веласкес",
    "title": "Juan de Pareja (ca. 1608–1670)",
    "titleRu": "Хуан де Пареха (около 1608–1670)",
    "year": "1650",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "81.3 × 69.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1971.86",
      "url": "https://www.metmuseum.org/art/collection/search/437869",
      "provenance": [
        "Приобретение при участии фондов Флетчера и Роджерса и друзей музея, 1971.",
        "Purchase with the Fletcher and Rogers Funds and contributions from friends of the museum, 1971."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 625",
      "titleRu": "Зал 625",
      "url": "https://www.metmuseum.org/art/collection/search/437869",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Веласкес написал портрет в Италии. На момент поездки Пареха был порабощён и работал в доме и мастерской художника.",
      "Velázquez painted the portrait in Italy. At the time of the journey Pareja was enslaved in the artist’s household and workshop."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437869.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437869",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437879",
    "artist": "Johannes Vermeer",
    "artistRu": "Ян Вермеер",
    "title": "Study of a Young Woman",
    "titleRu": "Этюд молодой женщины",
    "year": "ca. 1665–67",
    "yearRu": "около 1665–67",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "44.5 × 40 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1979.396.1",
      "url": "https://www.metmuseum.org/art/collection/search/437879",
      "provenance": [
        "Дар супругов Райтсман в память о Теодоре Руссо-младшем, 1979.",
        "Gift of Mr. and Mrs. Charles Wrightsman, in memory of Theodore Rousseau Jr., 1979."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/437881"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 614",
      "titleRu": "Зал 614",
      "url": "https://www.metmuseum.org/art/collection/search/437879",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Музей сопоставляет эту работу с «Девушкой с жемчужной серёжкой» из Маурицхёйса. В нью-йоркской карточке указана высота 44,5 см.",
      "The Met compares this work with Girl with a Pearl Earring in the Mauritshuis. The New York canvas measures 44.5 cm in height."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437879.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437879",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437881",
    "artist": "Johannes Vermeer",
    "artistRu": "Ян Вермеер",
    "title": "Young Woman with a Water Pitcher",
    "titleRu": "Молодая женщина с кувшином воды",
    "year": "ca. 1662",
    "yearRu": "около 1662",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "45.7 × 40.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "89.15.21",
      "url": "https://www.metmuseum.org/art/collection/search/437881",
      "provenance": [
        "Собрание Маркуанда, дар Генри Г. Маркуанда, 1889.",
        "Marquand Collection, Gift of Henry G. Marquand, 1889."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/437879"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 614",
      "titleRu": "Зал 614",
      "url": "https://www.metmuseum.org/art/collection/search/437881",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Первая картина Вермеера, попавшая в американское собрание. Кувшин и таз сделаны из позолоченного серебра.",
      "This was the first Vermeer to enter an American collection. The pitcher and basin are gilt silver."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437881.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437881",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437891",
    "artist": "Paolo Veronese (Paolo Caliari)",
    "artistRu": "Паоло Веронезе",
    "title": "Mars and Venus United by Love",
    "titleRu": "Марс и Венера, соединённые Любовью",
    "year": "1570s",
    "yearRu": "1570-е",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "205.7 × 161 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "10.189",
      "url": "https://www.metmuseum.org/art/collection/search/437891",
      "provenance": [
        "Фонд Джона Стюарта Кеннеди, 1910.",
        "John Stewart Kennedy Fund, 1910."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 608",
      "titleRu": "Зал 608",
      "url": "https://www.metmuseum.org/art/collection/search/437891",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "У двух амуров разные задачи. Один связывает пару, а второй удерживает коня Марса.",
      "The cupids have different tasks. One binds the couple together while the other holds back Mars’s horse."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437891.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437891",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-437926",
    "artist": "Antoine Watteau",
    "artistRu": "Антуан Ватто",
    "title": "Mezzetin",
    "titleRu": "Меццетен",
    "year": "ca. 1718–20",
    "yearRu": "около 1718–20",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "55.2 × 43.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "34.138",
      "url": "https://www.metmuseum.org/art/collection/search/437926",
      "provenance": [
        "Фонд Манси, 1934.",
        "Munsey Fund, 1934."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 629",
      "titleRu": "Зал 629",
      "url": "https://www.metmuseum.org/art/collection/search/437926",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Героя итальянской комедии дель арте парижская публика хорошо знала по сцене. Ватто перенёс его в заросший сад.",
      "The Paris public knew this character from Italian commedia dell’arte on stage. Watteau moved him into an overgrown garden."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-437926.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/437926",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438417",
    "artist": "Caspar David Friedrich",
    "artistRu": "Каспар Давид Фридрих",
    "title": "Two Men Contemplating the Moon",
    "titleRu": "Двое, созерцающие луну",
    "year": "ca. 1825–30",
    "yearRu": "около 1825–30",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "34.9 × 43.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2000.51",
      "url": "https://www.metmuseum.org/art/collection/search/438417",
      "provenance": [
        "Фонд Райтсман, 2000.",
        "Wrightsman Fund, 2000."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 807",
      "titleRu": "Зал 807",
      "url": "https://www.metmuseum.org/art/collection/search/438417",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Обоих наблюдателей мы видим со спины. В одном из них часто узнают самого Фридриха, но это предположение.",
      "We see both figures from behind. One has often been identified as Friedrich himself, though this remains a suggestion."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438417.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438417",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438814",
    "artist": "Eugène Delacroix",
    "artistRu": "Эжен Делакруа",
    "title": "The Abduction of Rebecca",
    "titleRu": "Похищение Ревекки",
    "year": "1846",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "100.3 × 81.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "03.30",
      "url": "https://www.metmuseum.org/art/collection/search/438814",
      "provenance": [
        "Коллекция Кэтрин Лориллард Вулф, фонд Вулф, 1903.",
        "Catharine Lorillard Wolfe Collection, Wolfe Fund, 1903."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 801",
      "titleRu": "Зал 801",
      "url": "https://www.metmuseum.org/art/collection/search/438814",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Источник сюжета — «Айвенго» Вальтера Скотта. В глубине картины горит замок Фрон де Бёфа, где держали Ревекку.",
      "The scene comes from Walter Scott’s Ivanhoe. In the distance the castle of Front de Boeuf, where Rebecca was held, is on fire."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438814.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438814",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438815",
    "artist": "Auguste Renoir",
    "artistRu": "Огюст Ренуар",
    "title": "Madame Georges Charpentier (Marguerite-Louise Lemonnier, 1848–1904) and Her Children, Georgette-Berthe (1872–1945) and Paul-Emile-Charles (1875–1895)",
    "titleRu": "Мадам Жорж Шарпантье (Маргерит Луиза Лемонье, 1848–1904) с детьми Жоржеттой Бертой (1872–1945) и Полем Эмилем Шарлем (1875–1895)",
    "year": "1878",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "153.7 × 190.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "07.122",
      "url": "https://www.metmuseum.org/art/collection/search/438815",
      "provenance": [
        "Коллекция Кэтрин Лориллард Вулф, фонд Вулф, 1907.",
        "Catharine Lorillard Wolfe Collection, Wolfe Fund, 1907."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 824",
      "titleRu": "Зал 824",
      "url": "https://www.metmuseum.org/art/collection/search/438815",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Ренуар написал семью в парижской гостиной в японском вкусе. Позднее об этом портрете писал Марсель Пруст.",
      "Renoir placed the family in their Japanese-style Paris sitting room. Marcel Proust later wrote about this portrait."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438815.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438815",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438817",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "The Dance Class",
    "titleRu": "Танцевальный класс",
    "year": "1874",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "83.5 × 77.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1987.47.1",
      "url": "https://www.metmuseum.org/art/collection/search/438817",
      "provenance": [
        "Завещание миссис Гарри Пейн Бингем, 1986.",
        "Bequest of Mrs. Harry Payne Bingham, 1986."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436141"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/438817",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Балерины и их матери ждут, пока одна из учениц сдаёт экзамен. Другой вариант композиции хранится в парижском музее Орсе.",
      "Dancers and their mothers wait while a pupil takes an examination. The Musée d’Orsay in Paris holds a variant."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438817.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438817",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438820",
    "artist": "Gustave Courbet",
    "artistRu": "Гюстав Курбе",
    "title": "Young Ladies of the Village",
    "titleRu": "Деревенские барышни",
    "year": "1851–52",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "194.9 × 261 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "40.175",
      "url": "https://www.metmuseum.org/art/collection/search/438820",
      "provenance": [
        "Дар Гарри Пейна Бингема, 1940.",
        "Gift of Harry Payne Bingham, 1940."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 812",
      "titleRu": "Зал 812",
      "url": "https://www.metmuseum.org/art/collection/search/438820",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Художник изобразил трёх сестёр в долине возле родного Орнана. Одна из них даёт милостыню юной пастушке.",
      "Courbet pictured his three sisters in a valley near his native Ornans. One offers alms to a young cowherd."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438820.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438820",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438821",
    "artist": "Paul Gauguin",
    "artistRu": "Поль Гоген",
    "title": "Ia Orana Maria (Hail Mary)",
    "titleRu": "Ia Orana Maria (Аве Мария)",
    "year": "1891",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "113.7 × 87.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "51.112.2",
      "url": "https://www.metmuseum.org/art/collection/search/438821",
      "provenance": [
        "Завещание Сэма А. Льюисона, 1951.",
        "Bequest of Sam A. Lewisohn, 1951."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 825",
      "titleRu": "Зал 825",
      "url": "https://www.metmuseum.org/art/collection/search/438821",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В марте 1892 года Гоген описал картину в письме. Ориентиром служит ангел с жёлтыми крыльями.",
      "Gauguin described the canvas in a letter in March 1892. Look for the angel with yellow wings."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438821.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438821",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-438822",
    "artist": "Henri Rousseau (le Douanier)",
    "artistRu": "Анри Руссо",
    "title": "The Repast of the Lion",
    "titleRu": "Трапеза льва",
    "year": "ca. 1907",
    "yearRu": "около 1907",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "113.7 × 160 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "51.112.5",
      "url": "https://www.metmuseum.org/art/collection/search/438822",
      "provenance": [
        "Завещание Сэма А. Льюисона, 1951.",
        "Bequest of Sam A. Lewisohn, 1951."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 825",
      "titleRu": "Зал 825",
      "url": "https://www.metmuseum.org/art/collection/search/438822",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Для своих джунглей Руссо зарисовывал растения в парижском ботаническом саду. Участие картины в Осеннем салоне 1907 года музей считает вероятным.",
      "Rousseau sketched plants at the Paris botanical garden for his jungle scenes. The Met considers the painting’s appearance at the 1907 Salon d’Automne probable."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-438822.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/438822",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-334999",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume design for a Brigand Boy in the Ballet 'Daphnis and Chloé', performed at the Théâtre du Châtelet in Paris, 1912",
    "titleRu": "Эскиз костюма юного разбойника к балету «Дафнис и Хлоя», театр Шатле, Париж, 1912",
    "year": "[1912]",
    "medium": [
      "акварель, графитный карандаш",
      "Watercolor and lead pencil"
    ],
    "size": "27.0 × 21.0 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "22.46",
      "url": "https://www.metmuseum.org/art/collection/search/334999",
      "provenance": [
        "Дар Альберта Галлатина, 1922.",
        "Gift of Albert Gallatin, 1922."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/698631"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/334999",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "По обе стороны от фигуры Бакст вынес узоры короткой туники. Сравните эти зигзаги с орнаментом костюма.",
      "Bakst drew patterns from the short tunic on either side of the figure. Compare those zigzags with the finished costume design."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-335000",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Study for Vaslav Nijinsky in the Role of Iksender in the Ballet \"La Péri\" (The Flower of Immortality), first performed in Paris, 1912",
    "titleRu": "Эскиз костюма Вацлава Нижинского в роли Искендера в балете «Пери» («Цветок бессмертия»), впервые поставленном в Париже в 1912 году",
    "year": "1922",
    "medium": [
      "акварель, золотая и серебряная краски по графитному рисунку",
      "Watercolor and gold and silver paints over graphite"
    ],
    "size": "67.6 × 48.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "22.226.1",
      "url": "https://www.metmuseum.org/art/collection/search/335000",
      "provenance": [
        "Дар сэра Джозефа Дювина, 1922.",
        "Gift of Sir Joseph Duveen, 1922."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/335000",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "В названии стоит год премьеры, а в поле датировки рисунка музей указывает 1922 год. Между этими датами десять лет.",
      "The title gives the year of the premiere. The museum’s date field for the drawing reads 1922, ten years later."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-335002",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Landscape with Shepherds, Set Design for the Ballet 'Daphnis and Chloé', performed at the Théâtre du Châtelet in Paris, 1912",
    "titleRu": "Пейзаж с пастухами. Эскиз декорации к балету «Дафнис и Хлоя», театр Шатле, Париж, 1912",
    "year": "[1911]",
    "medium": [
      "акварель",
      "Watercolor"
    ],
    "size": "33.3 × 50.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "22.226.2",
      "url": "https://www.metmuseum.org/art/collection/search/335002",
      "provenance": [
        "Дар сэра Джозефа Дювина, 1922.",
        "Gift of Sir Joseph Duveen, 1922."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/698631"
    },
    "show": {
      "venueId": "new-york-isaw",
      "venue": "Institute for the Study of the Ancient World, NYU",
      "city": "New York",
      "title": "Hymn to Apollo: The Ancient World and the Ballets Russes",
      "titleRu": "Гимн Аполлону. Античный мир и Русские балеты",
      "url": "https://isaw.nyu.edu/exhibitions/ballets-russes",
      "from": "2019-03-06",
      "to": "2019-06-02",
      "extraUrl": "https://isaw.nyu.edu/exhibitions/ballets-russes/objects/7"
    },
    "note": [
      "Акварель датирована 1911 годом. В 1912 году «Русские балеты» показали в Париже спектакль на музыку Мориса Равеля.",
      "The watercolour is dated 1911. The Ballets Russes staged the work to Maurice Ravel’s score in Paris in 1912."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-335856",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Tracing of a Ballet Costume: St Sebastian",
    "titleRu": "Калька балетного костюма. Святой Себастьян",
    "year": "1922",
    "medium": [
      "карандаш на кальке",
      "Pencil on tracing paper"
    ],
    "size": "30.6 × 27.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "66.753.3",
      "url": "https://www.metmuseum.org/art/collection/search/335856",
      "provenance": [
        "Дар Никиты Дмитриевича Лобанова, 1966.",
        "Gift of Nikita D. Lobanov, 1966."
      ]
    },
    "show": null,
    "note": [
      "Музей зафиксировал карандашную кальку 1922 года под номером 66.753.3. Соседний номер 66.753.2 относится к другому костюму.",
      "The museum catalogues this 1922 pencil tracing as 66.753.3. The adjacent number 66.753.2 refers to a different costume."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-335857",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Tracing of a Ballet Costume: Woman in Ruffles",
    "titleRu": "Калька балетного костюма. Женщина в оборках",
    "year": "1923",
    "medium": [
      "карандаш на двух склеенных листах кальки",
      "Pencil on two sheets of tracing paper glued together"
    ],
    "size": "33.3 × 24.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "66.753.2",
      "url": "https://www.metmuseum.org/art/collection/search/335857",
      "provenance": [
        "Дар Никиты Дмитриевича Лобанова, 1966.",
        "Gift of Nikita D. Lobanov, 1966."
      ]
    },
    "show": null,
    "note": [
      "Художник склеил два листа кальки. Размер 33,3 × 24,5 см относится к получившемуся рисунку целиком.",
      "Bakst joined two pieces of tracing paper. The dimensions of 33.3 × 24.5 cm describe the combined drawing."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-336946",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "'Fantaisie sur le costume moderne': Two female haute couture figures",
    "titleRu": "«Фантазия на тему современного костюма». Две женские фигуры в нарядах от кутюр",
    "year": "1910",
    "medium": [
      "графитный карандаш, кисть, акварель и кроющая краска",
      "Graphite, brush and watercolor and bodycolor"
    ],
    "size": "32.4 × 24.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "61.557.5",
      "url": "https://www.metmuseum.org/art/collection/search/336946",
      "provenance": [
        "Коллекция и фонд Элайши Уиттелси, 1961.",
        "The Elisha Whittelsey Collection, The Elisha Whittelsey Fund, 1961."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/336946",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "По записи куратора музея, Эрте узнал в наряде слева модель Поля Пуаре. Сам рисунок каталог относит к работам Бакста.",
      "A curator’s note records that Erté recognised a Paul Poiret ensemble on the left. The catalogue attributes the drawing itself to Bakst."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-382183",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Russian female dancer costume for \"La Fée des Poupées\"",
    "titleRu": "Эскиз костюма русской танцовщицы к балету «Фея кукол»",
    "year": "1903",
    "medium": [
      "графитный карандаш на кальке, разметка на квадраты",
      "Graphite on tracing paper; squared"
    ],
    "size": "36.1 × 27.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "66.753.4",
      "url": "https://www.metmuseum.org/art/collection/search/382183",
      "provenance": [
        "Дар Никиты Дмитриевича Лобанова, 1966.",
        "Gift of Nikita D. Lobanov, 1966."
      ]
    },
    "show": null,
    "note": [
      "Бакст перенёс действие из Вены в Петербург. На разграфлённой кальке обратите внимание на косу и тонкую трость.",
      "Bakst moved the setting from Vienna to Saint Petersburg. Look for the braid and slender cane in the squared drawing."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-489364",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Mme Ida Rubinstein",
    "titleRu": "Мадам Ида Рубинштейн",
    "year": "1917",
    "medium": [
      "акварель, гуашь и графитный карандаш на бумаге, наклеенной на холст",
      "Watercolor, gouache, and graphite on paper, mounted on canvas"
    ],
    "size": "128.3 × 69.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "64.97.1",
      "url": "https://www.metmuseum.org/art/collection/search/489364",
      "provenance": [
        "Собрание Честера Дейла, его завещание, 1962.",
        "The Chester Dale Collection, Bequest of Chester Dale, 1962."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/489364",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "В этом портрете Бакст соединил акварель и гуашь. Музей отдельно отмечает, что бумагу закрепили на холсте.",
      "Bakst combined watercolour and gouache in this portrait. The catalogue specifies that the paper was mounted on canvas."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-698630",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Design for a Courtier, likely for the Ballet 'La Belle au Bois Dormant' (Sleeping Beauty), premiered at the Alhambra Theatre in London, 1921",
    "titleRu": "Эскиз костюма придворного, вероятно к балету «Спящая красавица», театр «Альгамбра», Лондон, 1921",
    "year": "ca. 1921",
    "yearRu": "около 1921",
    "medium": [
      "акварель, графитный карандаш, золотая краска",
      "Watercolor, graphite, gold paint"
    ],
    "size": "27.9 × 21 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2015.787.4",
      "url": "https://www.metmuseum.org/art/collection/search/698630",
      "provenance": [
        "Завещание Салли Блюменталь, 2015.",
        "Bequest of Sallie Blumenthal, 2015."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/698633"
    },
    "show": null,
    "note": [
      "Связь с постановкой Дягилева остаётся предположительной. В отличие от листа с придворной дамой, здесь музей отмечает золотую краску.",
      "The link to Diaghilev’s production remains tentative. Unlike the sheet for the female courtier, this entry lists gold paint."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-698631",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Design for a Woman from the Village, for the Ballet 'Daphnis and Chloé', performed at the Théâtre du Châtelet in Paris, 1912",
    "titleRu": "Эскиз костюма крестьянки к балету «Дафнис и Хлоя», театр Шатле, Париж, 1912",
    "year": "[1912]",
    "medium": [
      "акварель и графитный карандаш",
      "Watercolor and graphite"
    ],
    "size": "26 × 21.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2015.787.5",
      "url": "https://www.metmuseum.org/art/collection/search/698631",
      "provenance": [
        "Завещание Салли Блюменталь, 2015.",
        "Bequest of Sallie Blumenthal, 2015."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/334999"
    },
    "show": {
      "venueId": "new-york-isaw",
      "venue": "Institute for the Study of the Ancient World, NYU",
      "city": "New York",
      "title": "Hymn to Apollo: The Ancient World and the Ballets Russes",
      "titleRu": "Гимн Аполлону. Античный мир и Русские балеты",
      "url": "https://isaw.nyu.edu/exhibitions/ballets-russes",
      "from": "2019-03-06",
      "to": "2019-06-02",
      "extraUrl": "https://isaw.nyu.edu/exhibitions/ballets-russes/objects/82"
    },
    "note": [
      "Сопоставьте вертикальный лист с пейзажем Бакста для того же балета Фокина. Эскиз декорации имеет горизонтальный формат.",
      "Compare this upright sheet with Bakst’s landscape for the same Fokine ballet. The set design has a horizontal format."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-698632",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Design for a Eunuch in Scheherazade",
    "titleRu": "Эскиз костюма евнуха к балету «Шехеразада»",
    "year": "1912",
    "medium": [
      "гуашь, графитный карандаш, блики золотой краской",
      "Gouache and graphite, heightened with gold paint"
    ],
    "size": "43.2 × 27.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2015.787.6",
      "url": "https://www.metmuseum.org/art/collection/search/698632",
      "provenance": [
        "Завещание Салли Блюменталь, 2015.",
        "Bequest of Sallie Blumenthal, 2015."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/698632",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "Парижская премьера балета состоялась в 1910 году. Лист с золотыми бликами на гуаши датирован 1912 годом.",
      "The ballet premiered in Paris in 1910. This gouache with highlights in gold paint dates to 1912."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-698633",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Costume Design for a Female Courtier, likely for the Ballet 'La Belle au Bois Dormant' (Sleeping Beauty), premiered at the Alhambra Theatre in London, 1921",
    "titleRu": "Эскиз костюма придворной дамы, вероятно к балету «Спящая красавица», театр «Альгамбра», Лондон, 1921",
    "year": "ca. 1921",
    "yearRu": "около 1921",
    "medium": [
      "акварель и графитный карандаш",
      "Watercolor and graphite"
    ],
    "size": "29.2 × 16.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2015.787.7",
      "url": "https://www.metmuseum.org/art/collection/search/698633",
      "provenance": [
        "Завещание Салли Блюменталь, 2015.",
        "Bequest of Sallie Blumenthal, 2015."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/698630"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Drawings and Prints: Selections from the Permanent Collection",
      "titleRu": "Рисунки и гравюры. Избранное из постоянного собрания",
      "url": "https://www.metmuseum.org/art/collection/search/698633",
      "from": "2017-05-09",
      "to": "2017-08-07"
    },
    "note": [
      "Женский костюм записан под номером 2015.787.7. Его связь с последней совместной работой Бакста и Дягилева пока предположительна.",
      "The female courtier is catalogued as 2015.787.7. Its connection with the last collaboration between Bakst and Diaghilev remains tentative."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-698634",
    "artist": "Léon Bakst",
    "artistRu": "Лев Бакст",
    "title": "Design for a Daybed, used by Ida Rubinstein during the Rehearsals for Cleopatra",
    "titleRu": "Проект кушетки Иды Рубинштейн для репетиций «Клеопатры»",
    "year": "1909",
    "medium": [
      "гуашь, графитный карандаш и золотая краска",
      "Gouache, graphite, and gold paint"
    ],
    "size": "22.9 × 31.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2015.787.8",
      "url": "https://www.metmuseum.org/art/collection/search/698634",
      "provenance": [
        "Завещание Салли Блюменталь, 2015.",
        "Bequest of Sallie Blumenthal, 2015."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/492558"
    },
    "show": {
      "venueId": "new-york-isaw",
      "venue": "Institute for the Study of the Ancient World, NYU",
      "city": "New York",
      "title": "Hymn to Apollo: The Ancient World and the Ballets Russes",
      "titleRu": "Гимн Аполлону. Античный мир и Русские балеты",
      "url": "https://isaw.nyu.edu/exhibitions/ballets-russes",
      "from": "2019-03-06",
      "to": "2019-06-02",
      "extraUrl": "https://isaw.nyu.edu/exhibitions/ballets-russes/objects/87"
    },
    "note": [
      "По русской надписи под рисунком музей относит кушетку к парижской постановке 1909 года. Спектакль в Мариинском театре состоялся годом ранее.",
      "A Russian inscription identifies the daybed with the 1909 Paris production. The staging at the Mariinsky Theatre had taken place a year earlier."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-492554",
    "artist": "Alexander Benois",
    "artistRu": "Александр Бенуа",
    "title": "City Scene (Stage Design)",
    "titleRu": "Городская сцена. Эскиз декорации",
    "year": "1927",
    "medium": [
      "акварель, гуашь, тушь и графитный карандаш на бумаге",
      "Watercolor, gouache, and ink with graphite on paper"
    ],
    "size": "47.8 × 59.1 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2007.49.20",
      "url": "https://www.metmuseum.org/art/collection/search/492554",
      "provenance": [
        "Завещание Уильяма С. Либермана, 2005.",
        "Bequest of William S. Lieberman, 2005."
      ]
    },
    "show": {
      "venueId": "new-york-moma",
      "venue": "Museum of Modern Art (MoMA)",
      "city": "New York",
      "title": "Painters for the Theatre: An Invitation to the Theatre Arts Collection",
      "titleRu": "Живописцы для театра. Знакомство с театральной коллекцией",
      "url": "https://www.metmuseum.org/art/collection/search/492554",
      "from": "1973-11-19",
      "to": "1974-01-13",
      "extraUrl": "https://raw.githubusercontent.com/MuseumofModernArt/exhibitions/master/MoMAExhibitions1929to1989.csv"
    },
    "note": [
      "В разделе Exhibition History музей приводит название из списка MoMA. Это городская площадь в третьем действии «Золотого петушка» Римского-Корсакова. Даты проверены по реестру MoMA, выставка № 1048.",
      "The Exhibition History tab gives MoMA’s checklist title. It places the town square in Act III of Rimsky-Korsakov’s The Golden Cockerel. Dates follow MoMA’s register, exhibition 1048."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-492558",
    "artist": "Robert Delaunay",
    "artistRu": "Робер Делоне",
    "title": "Stage Design for Cleopatra",
    "titleRu": "Эскиз декорации к «Клеопатре»",
    "year": "ca. 1918",
    "yearRu": "около 1918",
    "medium": [
      "гуашь и металлическая краска по графитному рисунку на бумаге",
      "Gouache and metallic paint over graphite on paper"
    ],
    "size": "34.6 × 47.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "2007.49.35",
      "url": "https://www.metmuseum.org/art/collection/search/492558",
      "provenance": [
        "Завещание Уильяма С. Либермана, 2005.",
        "Bequest of William S. Lieberman, 2005."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/698634"
    },
    "show": {
      "venueId": "new-york-isaw",
      "venue": "Institute for the Study of the Ancient World, NYU",
      "city": "New York",
      "title": "Hymn to Apollo: The Ancient World and the Ballets Russes",
      "titleRu": "Гимн Аполлону. Античный мир и Русские балеты",
      "url": "https://isaw.nyu.edu/exhibitions/ballets-russes",
      "from": "2019-03-06",
      "to": "2019-06-02",
      "extraUrl": "https://isaw.nyu.edu/exhibitions/ballets-russes/objects/18"
    },
    "note": [
      "После пожара 1917 года балет оформили заново. Робер Делоне работал над декорациями, Соня Делоне создала костюмы. Для листа 2007.49.35 The Met даёт высоту 34,6 см, NYU — 34,9 см и дополнительно указывает акварель. Пропорции взяты у The Met.",
      "The ballet needed new designs after a fire in 1917. Robert Delaunay took on the sets and Sonia Delaunay created the costumes. For sheet 2007.49.35 The Met gives a height of 34.6 cm. NYU gives 34.9 cm and also lists watercolour. The proportions follow The Met."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-343025",
    "artist": "Erté (Romain de Tirtoff)",
    "artistRu": "Эрте (Роман Тыртов)",
    "title": "Stage design for \"Le Mandoliniste,\" George White's Scandals, New York, 1926",
    "titleRu": "Эскиз декорации к номеру «Мандолинист» для ревю «Скандалы Джорджа Уайта», Нью-Йорк, 1926",
    "year": "1926",
    "medium": [
      "гуашь и металлическая краска",
      "Gouache and metallic paint"
    ],
    "size": "28.3 × 39.4 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "67.762.191",
      "url": "https://www.metmuseum.org/art/collection/search/343025",
      "provenance": [
        "Приобретение на средства Фонда Мартина, 1967.",
        "Purchase, The Martin Foundation Inc. Gift, 1967."
      ]
    },
    "show": null,
    "note": [
      "Нью-йоркский эскиз Эрте выполнен гуашью с металлической краской. Каталог связывает его с конкретным номером ревю 1926 года.",
      "Erté used gouache and metallic paint in this New York design. The catalogue identifies a specific act in the 1926 revue."
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-436123",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "The Ballet from \"Robert le Diable\"",
    "titleRu": "Балетная сцена из оперы «Роберт-Дьявол»",
    "year": "1871",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "66 × 54.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.552",
      "url": "https://www.metmuseum.org/art/collection/search/436123",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436121"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436123",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "В центре картины зритель навёл бинокль на публику. К моменту работы Дега опере Джакомо Мейербера исполнилось сорок лет.",
      "At centre a man directs his binoculars at the audience. Giacomo Meyerbeer’s opera was forty years old when Degas painted this scene."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436123.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436123",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436132",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "The Dance Lesson",
    "titleRu": "Урок танца",
    "year": "ca. 1879",
    "yearRu": "около 1879",
    "medium": [
      "пастель и чёрный мел на трёх соединённых листах веленевой бумаги",
      "Pastel and black chalk on three pieces of wove paper, joined together"
    ],
    "size": "64.5 × 56.2 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1971.185",
      "url": "https://www.metmuseum.org/art/collection/search/436132",
      "provenance": [
        "Собрание Хавемайеров, дар Адалин Хавемайер Перкинс в память об отце, Хорасе Хавемайере, 1971.",
        "H. O. Havemeyer Collection, Gift of Adaline Havemeyer Perkins, in memory of her father, Horace Havemeyer, 1971."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 816",
      "titleRu": "Зал 816",
      "url": "https://www.metmuseum.org/art/collection/search/436132",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Дега нарастил лист сверху и справа, вероятно, чтобы поместить в композицию скрипача. В основе пастели три соединённых фрагмента бумаги.",
      "Degas added paper at the top and right, possibly to fit the violinist into the composition. The pastel spans three joined pieces."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436132.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436132",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436134",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancer Onstage",
    "titleRu": "Танцовщица на сцене",
    "year": "ca. 1877",
    "yearRu": "около 1877",
    "medium": [
      "гуашь по графитному рисунку на тонкой жёлтой мелованной веленевой бумаге, наклеенной на картон",
      "Gouache over graphite underdrawing on thin wove commercially coated yellow paper, laid down on board"
    ],
    "size": "17.1 × 21.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "1974.356.30",
      "url": "https://www.metmuseum.org/art/collection/search/436134",
      "provenance": [
        "Собрание Лесли и Эммы Шейфер, завещание Эммы А. Шейфер, 1973.",
        "The Lesley and Emma Sheafer Collection, Bequest of Emma A. Sheafer, 1973."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Degas in the Metropolitan",
      "titleRu": "Дега в Метрополитен-музее",
      "url": "https://www.metmuseum.org/art/collection/search/436134",
      "from": "1977-02-26",
      "to": "1977-09-04"
    },
    "note": [
      "Для пропорций выбран лист гуаши. Его размер 17,1 × 21,3 см, а картонная подложка чуть больше, 17,8 × 22,9 см.",
      "The proportions follow the sheet of gouache, 17.1 × 21.3 cm. Its backing board is slightly larger at 17.8 × 22.9 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436134.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436134",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436135",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancer with a Fan",
    "titleRu": "Танцовщица с веером",
    "year": "ca. 1880",
    "yearRu": "около 1880",
    "medium": [
      "пастель на серо-зелёной бумаге верже",
      "Pastel on gray-green laid paper"
    ],
    "size": "61 × 41.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.188",
      "url": "https://www.metmuseum.org/art/collection/search/436135",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436136"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 816",
      "titleRu": "Зал 816",
      "url": "https://www.metmuseum.org/art/collection/search/436135",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Эта ранняя пастель на серо-зелёной бумаге служила этюдом к картине, которая хранится в Институте искусства Кларка. Поздний лист с тем же названием выполнен на кальке.",
      "This earlier pastel on grey-green paper is a study for a painting at the Clark Art Institute. The later work of the same title uses tracing paper."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436135.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436135",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436136",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancer with a Fan",
    "titleRu": "Танцовщица с веером",
    "year": "ca. 1890–95",
    "yearRu": "около 1890–95",
    "medium": [
      "пастель и уголь на светло-коричневой веленевой кальке",
      "Pastel and charcoal on buff-colored wove tracing paper"
    ],
    "size": "55.6 × 48.9 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.557",
      "url": "https://www.metmuseum.org/art/collection/search/436136",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436135"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 816",
      "titleRu": "Зал 816",
      "url": "https://www.metmuseum.org/art/collection/search/436136",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "У поздней «Танцовщицы» дважды прочерчена дуга раскрытого веера. Ширина листа 48,9 см отличает его от более узкой пастели около 1880 года.",
      "The later dancer’s open fan has a doubled outline. At 48.9 cm the sheet is wider than the pastel from around 1880."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436136.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436136",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436138",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancers in the Rehearsal Room with a Double Bass",
    "titleRu": "Танцовщицы в репетиционном зале с контрабасом",
    "year": "ca. 1882–85",
    "yearRu": "около 1882–85",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "39.1 × 89.5 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.127",
      "url": "https://www.metmuseum.org/art/collection/search/436138",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436138",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Один из первых вытянутых по горизонтали видов репетиции. За два десятилетия Дега использовал такой формат более сорока раз.",
      "This is an early rehearsal scene in an elongated horizontal format. Degas used that format more than forty times over two decades."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436138.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436138",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436139",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancers Practicing at the Barre",
    "titleRu": "Танцовщицы у станка",
    "year": "1877",
    "medium": [
      "смешанная техника на холсте",
      "Mixed media on canvas"
    ],
    "size": "75.6 × 81.3 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.34",
      "url": "https://www.metmuseum.org/art/collection/search/436139",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436139",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Лейкой слева смачивали пол, чтобы не поднималась пыль. Найдите похожий силуэт в позе балерины справа.",
      "The watering can at left kept dust down on the rehearsal floor. Find its shape echoed in the dancer at right."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436139.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436139",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436140",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Dancers, Pink and Green",
    "titleRu": "Танцовщицы в розовом и зелёном",
    "year": "ca. 1890",
    "yearRu": "около 1890",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "82.2 × 75.6 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.42",
      "url": "https://www.metmuseum.org/art/collection/search/436140",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436140",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Дега наносил густую масляную краску и кистью, и пальцами. Эффект пастели здесь создаёт живопись на холсте.",
      "Degas built up thick oil paint with both brushes and fingers. The pastel-like effect comes from oils on canvas."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436140.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436140",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436141",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "The Dancing Class",
    "titleRu": "Класс танцев",
    "year": "ca. 1870",
    "yearRu": "около 1870",
    "medium": [
      "масло на дереве",
      "Oil on wood"
    ],
    "size": "19.7 × 27 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.184",
      "url": "https://www.metmuseum.org/art/collection/search/436141",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/438817"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436141",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Для первого изображения танцевального класса Дега приглашал моделей в мастерскую. Доступа за кулисы Парижской оперы у него ещё не было.",
      "For his first depiction of a dance class Degas had models pose in his studio. He had yet to gain backstage access at the Paris Opéra."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436141.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436141",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
  },
  {
    "id": "met-436142",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Fan Mount: Dancers",
    "titleRu": "Экран веера. Танцовщицы",
    "year": "1879",
    "medium": [
      "акварель и металлическая краска на шёлке",
      "Watercolor and metallic paint on silk"
    ],
    "size": "19.1 × 57.8 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.555",
      "url": "https://www.metmuseum.org/art/collection/search/436142",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436143"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 816",
      "titleRu": "Зал 816",
      "url": "https://www.metmuseum.org/art/collection/search/436142",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Этим расписанным веером владела Мэри Кассат. При одинаковом годе и технике он на 3,8 см шире веера «Балет».",
      "Mary Cassatt owned this painted fan. It shares a date and medium with The Ballet but is 3.8 cm wider."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436142.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436142",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "caption": [
        "Размер указан для веера. В кадр входят поля.",
        "Dimensions refer to the fan. The photograph includes margins."
      ]
    }
  },
  {
    "id": "met-436143",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Fan Mount: The Ballet",
    "titleRu": "Экран веера. Балет",
    "year": "1879",
    "medium": [
      "акварель и металлическая краска на шёлке",
      "Watercolor and metallic paint on silk"
    ],
    "size": "15.6 × 54 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.554",
      "url": "https://www.metmuseum.org/art/collection/search/436143",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ],
      "extraUrl": "https://www.metmuseum.org/art/collection/search/436142"
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 816",
      "titleRu": "Зал 816",
      "url": "https://www.metmuseum.org/art/collection/search/436143",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Золотистый контур танцовщиц сделан из порошка латуни. Слева на сцене музей отмечает серебряную пудру.",
      "The golden outlines of the dancers contain brass powder. The museum identifies silver powder on the stage at left."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436143.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436143",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
      "caption": [
        "Размер указан для веера. В кадр входят поля.",
        "Dimensions refer to the fan. The photograph includes margins."
      ]
    }
  },
  {
    "id": "met-436145",
    "artist": "Edgar Degas",
    "artistRu": "Эдгар Дега",
    "title": "Joseph-Henri Altès (1826–1895)",
    "titleRu": "Жозеф Анри Альтес (1826–1895)",
    "year": "1868",
    "medium": [
      "масло на холсте",
      "Oil on canvas"
    ],
    "size": "25.1 × 20 cm",
    "collection": {
      "venueId": "new-york-met-fifth-avenue",
      "inventory": "29.100.181",
      "url": "https://www.metmuseum.org/art/collection/search/436145",
      "provenance": [
        "Собрание Хавемайеров, завещание Луизины Хавемайер, 1929.",
        "H. O. Havemeyer Collection, Bequest of Mrs. H. O. Havemeyer, 1929."
      ]
    },
    "show": {
      "venueId": "new-york-met-fifth-avenue",
      "venue": "The Met Fifth Avenue",
      "city": "New York",
      "title": "Gallery 815",
      "titleRu": "Зал 815",
      "url": "https://www.metmuseum.org/art/collection/search/436145",
      "galleryAsOf": "2026-12-15"
    },
    "note": [
      "Первого флейтиста Парижской оперы Дега написал в профиль. Луизина Хавемайер повесила его портрет между двумя ренессансными. С надставками 27 × 21,6 см.",
      "Degas painted the principal flautist of the Paris Opéra in profile. Louisine Havemeyer hung the work between two Renaissance portraits. With added strips 27 × 21.6 cm."
    ],
    "checked": "2026-12-15",
    "image": {
      "file": "met-436145.jpg",
      "credit": "The Metropolitan Museum of Art",
      "license": "CC0",
      "url": "https://www.metmuseum.org/art/collection/search/436145",
      "rights": "https://www.metmuseum.org/hubs/open-access",
      "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
    }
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
    "checked": "2026-12-15",
    "sessionDates": [
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
      "2026-12-08",
      "2026-12-10",
      "2026-12-19"
    ]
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
      "ru-levitan-eternal-peace",
      "ru-perov-tea-at-mytishchi"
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
      "ru-vrubel-pearl",
      "ru-vrubel-faust-flight",
      "ru-vrubel-lilac-tretyakov"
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
      "ru-aivazovsky-mercury",
      "ru-aivazovsky-deluge"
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
  },
  {
    "id": "msk-bashmet-mozart",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "«Солисты Москвы» и Борис Березовский",
      "Moscow Soloists and Boris Berezovsky"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://meloman.ru/concert/kzch-2026-12-15-19/",
    "description": [
      [
        "Юрий Башмет дирижирует камерным ансамблем «Солисты Москвы». За роялем Борис Березовский, партия скрипки у Валерии Абрамовой.",
        "Yuri Bashmet conducts the Moscow Soloists, with Boris Berezovsky at the piano and Valeria Abramova on violin."
      ],
      [
        "После «Маленькой ночной серенады» Моцарта в программе стоит его Четырнадцатый концерт. У Шуберта любопытно сравнить Рондо для скрипки и квартет «Смерть и девушка» в обработке Малера.",
        "Mozart’s Eine kleine Nachtmusik shares the bill with his Fourteenth Piano Concerto. Compare Schubert’s Rondo for violin with Mahler’s arrangement of the Death and the Maiden quartet."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-volkova-sibelius",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Ольга Волкова. Сибелиус и Скрябин",
      "Olga Volkova plays Sibelius"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://meloman.ru/concert/kzch-2026-12-16/",
    "description": [
      [
        "Скрипачка Ольга Волкова играет концерт Сибелиуса ре минор с оркестром Московской филармонии. За пультом Михаил Татарников.",
        "Olga Volkova plays Sibelius’s Violin Concerto in D minor with the Moscow Philharmonic Orchestra under Mikhail Tatarnikov."
      ],
      [
        "В Третьей симфонии Скрябина, «Божественной поэме», солиста уже нет. Попробуйте проследить, кому в оркестре достаётся ведущая мелодия.",
        "In Scriabin’s Third Symphony, the Divine Poem, there is no soloist. Follow the leading melody as it passes between orchestral sections."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-pinkhasovich-mahler",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Борис Пинхасович. Малер и Штраус",
      "Boris Pinkhasovich sings Mahler"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://meloman.ru/concert/kzch-2026-12-17/",
    "description": [
      [
        "Баритон Борис Пинхасович и Госоркестр имени Светланова обращаются к песням Малера из цикла «Волшебный рог мальчика».",
        "Baritone Boris Pinkhasovich joins the Svetlanov Symphony Orchestra for songs from Mahler’s Des Knaben Wunderhorn."
      ],
      [
        "Рядом с вокальным циклом Филипп Чижевский ставит симфоническую поэму Рихарда Штрауса «Так говорил Заратустра». Как меняется рассказ, когда исчезают слова?",
        "Philipp Chizhevsky pairs the songs with Richard Strauss’s tone poem Also sprach Zarathustra. How does the storytelling change once the words fall away?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-favorin-sonatas",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Юрий Фаворин. Четыре сонаты",
      "Yury Favorin plays four sonatas"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://meloman.ru/concert/kzch-2026-12-20/",
    "description": [
      [
        "В сольном вечере Юрия Фаворина у каждого композитора своя пара сонат. У Бетховена это «Лунная» и последняя, Тридцать вторая.",
        "Yury Favorin gives each composer a pair of works. Beethoven’s Moonlight Sonata is heard alongside his last piano sonata, No. 32."
      ],
      [
        "Первые две фортепианные сонаты Шостаковича заявлены в обратном порядке. Вторая написана в си миноре, Первая — в до мажоре.",
        "Shostakovich’s two piano sonatas appear in reverse order on the programme. The Second is in B minor and the First in C major."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-zakharova-repin",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Па-де-де на пальцах и для пальцев",
      "Pas de deux for toes and fingers"
    ],
    "from": "2026-12-21",
    "to": "2026-12-21",
    "url": "https://meloman.ru/concert/kzch-2026-12-21/",
    "description": [
      [
        "На сцене встречаются балерина Светлана Захарова и скрипач Вадим Репин. В программе Репин указан и как дирижёр.",
        "Ballerina Svetlana Zakharova shares the stage with violinist Vadim Repin, who is also credited as conductor."
      ],
      [
        "Среди участников вечера — премьеры Большого театра и ансамбль солистов Российского национального оркестра. За одним движением можно следить дважды, по смычку и по шагу.",
        "The cast includes Bolshoi principals and an ensemble from the Russian National Orchestra. Track the pulse in two places, in the swing of a bow and in a dancer’s step."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-gerzmava-organ",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Хибла Герзмава. Голос, орган и арфа",
      "Hibla Gerzmava with organ and harp"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://meloman.ru/concert/kzch-2026-12-22/",
    "description": [
      [
        "У сопрано Хиблы Герзмавы в этот вечер два инструментальных партнёра. За органом Иван Царёв, за арфой Евгения Марченко.",
        "Soprano Hibla Gerzmava has two instrumental partners for this recital. Ivan Tsarev plays the organ and Evgenia Marchenko the harp."
      ],
      [
        "Прислушайтесь к тому, как заканчивается нота. У голоса её длину определяет дыхание, у арфы звук угасает после щипка.",
        "Listen to the very end of a note. A singer shapes it with breath, while a harp string rings on after it is plucked."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-berezovsky-scriabin",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Борис Березовский. Великие инструментальные концерты",
      "Boris Berezovsky in Great Instrumental Concertos"
    ],
    "from": "2026-12-23",
    "to": "2026-12-23",
    "url": "https://meloman.ru/concert/kzch-2026-12-23/",
    "description": [
      [
        "Борис Березовский играет с Госоркестром имени Светланова под управлением Алексея Рубина. В центре программы фортепианный концерт Скрябина.",
        "Boris Berezovsky joins the Svetlanov Symphony Orchestra under Alexey Rubin for a programme featuring Scriabin’s Piano Concerto."
      ],
      [
        "В «Вариациях на тему детской песенки» Донаньи стоит поймать знакомую мелодию. Оркестровую часть вечера составляют «Утёс» Рахманинова и сюита из «Кавалера розы» Штрауса.",
        "Try to spot the familiar tune in Dohnányi’s Variations on a Nursery Song. Orchestral works include Rachmaninoff’s The Rock and a suite from Strauss’s Der Rosenkavalier."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-chizhevsky-rameau",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Камерный оркестр России. Французское барокко",
      "Chamber Orchestra of Russia plays French Baroque"
    ],
    "from": "2026-12-24",
    "to": "2026-12-24",
    "url": "https://meloman.ru/concert/kzch-2026-12-24/",
    "description": [
      [
        "Филипп Чижевский собрал две сюиты из французских спектаклей. «Галантные Индии» Рамо — опера-балет, «Мещанин во дворянстве» Люлли — комедия-балет.",
        "Philipp Chizhevsky pairs two suites from the French stage. Rameau’s Les Indes galantes is an opéra-ballet and Lully’s Le Bourgeois gentilhomme a comédie-ballet."
      ],
      [
        "В составе исполнителей есть неожиданный для барочной программы участник. За электронику отвечает Юра Гинзбург.",
        "The programme credits an unusual collaborator for a Baroque concert. Yura Ginzburg is in charge of electronics."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-mkhitaryan-avetisyan",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Кристина Мхитарян и Липарит Аветисян",
      "Kristina Mkhitaryan and Liparit Avetisyan"
    ],
    "from": "2026-12-25",
    "to": "2026-12-25",
    "url": "https://meloman.ru/concert/kzch-2026-12-25/",
    "description": [
      [
        "Фёдор Безносиков дирижирует Российским национальным оркестром. Среди оперных сцен вечера — дуэт Хозе и Микаэлы из «Кармен» Бизе.",
        "Fyodor Beznosikov conducts the Russian National Orchestra. The evening’s operatic scenes include the duet for José and Micaëla from Bizet’s Carmen."
      ],
      [
        "В отрывках из «Иоланты» Чайковского можно сопоставить сольное ариозо героини и её диалог с Водемоном.",
        "In the excerpts from Tchaikovsky’s Iolanta, compare the heroine’s solo arioso with her dialogue with Vaudémont."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-lugansky-brahms",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Николай Луганский. Брамс и Бетховен",
      "Nikolai Lugansky plays Brahms"
    ],
    "from": "2026-12-26",
    "to": "2026-12-26",
    "url": "https://meloman.ru/concert/kzch-2026-12-26/",
    "description": [
      [
        "Николай Луганский играет Первый фортепианный концерт Брамса с Большим симфоническим оркестром имени Чайковского. Дирижирует Арсентий Ткаченко.",
        "Nikolai Lugansky plays Brahms’s First Piano Concerto with the Tchaikovsky Symphony Orchestra under Arseny Tkachenko."
      ],
      [
        "Второе крупное сочинение вечера — Седьмая симфония Бетховена. Уследите за повторяющимся ритмом в её второй части, Allegretto.",
        "The other large-scale work is Beethoven’s Seventh Symphony. Listen for the recurring rhythm of its second movement, the Allegretto."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-matsuev-jazz",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Новый год в джазовых тонах",
      "New Year in Jazz"
    ],
    "from": "2026-12-27",
    "to": "2026-12-27",
    "url": "https://meloman.ru/concert/kzch-2026-12-27/",
    "description": [
      [
        "Денис Мацуев и Российский национальный молодёжный симфонический оркестр дают концерт без антракта. За пультом Иван Никифорчин.",
        "Denis Matsuev and the Russian National Youth Symphony Orchestra play a single uninterrupted set under Ivan Nikiforchin."
      ],
      [
        "В афише рядом с саксофоном и контрабасом стоят домра и валторна. Их партии заявлены за Екатериной Мочаловой и Аркадием Шилклопером.",
        "The line-up places domra and French horn alongside saxophone and double bass. Ekaterina Mochalova and Arkady Shilkloper play the two less familiar jazz voices."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-moiseyev-winter",
    "venueId": "msk-tchaikovsky-hall",
    "category": "performance",
    "title": [
      "Ансамбль Игоря Моисеева. «Метелица» и «На катке»",
      "Igor Moiseyev Ensemble. Snowstorm and At the Skating Rink"
    ],
    "from": "2026-12-28",
    "to": "2026-12-28",
    "url": "https://meloman.ru/concert/kzch-28-12-2026/",
    "description": [
      [
        "Между зимней фантазией «Метелица» и картиной «На катке» ансамбль показывает танцы Эстонии, Белоруссии, Греции и Венесуэлы.",
        "Between the winter fantasy Snowstorm and At the Skating Rink, the ensemble presents dances from Estonia, Belarus, Greece and Venezuela."
      ],
      [
        "В сюите «День на корабле» поищите два разных ритма. За эпизодом «Машинное отделение» в программе идёт матросское «Яблочко».",
        "Listen for a change of rhythm in A Day on Board Ship. The Engine Room is followed on the programme by the sailors’ dance Yablochko."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-music-of-life",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Юбилейный гала-концерт «Музыка жизни»",
      "Music of Life anniversary gala"
    ],
    "from": "2026-12-29",
    "to": "2026-12-29",
    "url": "https://meloman.ru/concert/kzch-29-12-2026/",
    "description": [
      [
        "В афише гала-концерта рядом стоят бас Ильдар Абдразаков, сопрано Хибла Герзмава и меццо-сопрано Агунда Кулаева.",
        "The gala brings together bass Ildar Abdrazakov, soprano Hibla Gerzmava and mezzo-soprano Agunda Kulaeva."
      ],
      [
        "Балет представляет Светлана Захарова, скрипку — Вадим Репин. Эту же пару можно найти в афише зала за 21 декабря.",
        "Ballerina Svetlana Zakharova and violinist Vadim Repin also appear together on the hall’s programme for 21 December."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-gergiev-shchedrin",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Валерий и Абисал Гергиевы. Щедрин и Прокофьев",
      "Valery and Abisal Gergiev. Shchedrin and Prokofiev"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://meloman.ru/concert/kzch-30-12-2026/",
    "description": [
      [
        "Абисал Гергиев играет Первый фортепианный концерт Щедрина. Российским национальным молодёжным симфоническим оркестром дирижирует Валерий Гергиев.",
        "Abisal Gergiev plays Shchedrin’s First Piano Concerto. Valery Gergiev conducts the Russian National Youth Symphony Orchestra."
      ],
      [
        "Концерт обрамляют две балетные сюиты. Сначала оркестр рассказывает сказку о Коньке-Горбунке, затем переносит слушателя в «Золушку» Прокофьева.",
        "Two ballet suites frame the concerto. Shchedrin’s The Little Humpbacked Horse opens the programme and Prokofiev’s Cinderella brings it to a close."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-bashmet-new-year",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Новый год с Юрием Башметом",
      "New Year with Yuri Bashmet"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://meloman.ru/concert/kzch-2026-12-31/",
    "description": [
      [
        "В последний вечер декабря за дирижёрский пульт встаёт Юрий Башмет. Концерт начинается в 18:00, на час раньше предыдущего вечера в этом зале.",
        "Yuri Bashmet takes the podium on New Year’s Eve. The concert starts at 6 pm, an hour earlier than the previous evening’s programme."
      ],
      [
        "Филармония указывает антракт и возрастную отметку 12+. На дату проверки список сочинений ещё не опубликован.",
        "The Philharmonic lists an interval and a 12+ age rating. The repertoire had yet to be published when the listing was checked."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-dervoed-aranjuez",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Артём Дервоед. «Аранхуэс»",
      "Artyom Dervoed plays Aranjuez"
    ],
    "from": "2027-01-05",
    "to": "2027-01-05",
    "url": "https://meloman.ru/concert/kzch-05-01-2027/",
    "description": [
      [
        "Гитарист Артём Дервоед играет «Аранхуэс» Родриго с оркестром Московской филармонии. Дирижирует Андрей Колясников.",
        "Guitarist Artyom Dervoed performs Rodrigo’s Concierto de Aranjuez with the Moscow Philharmonic Orchestra and Andrey Kolyasnikov."
      ],
      [
        "В программе два каприччио, Испанское Римского-Корсакова и Итальянское Чайковского. Сравните, какие инструменты подхватывают танцевальные мелодии.",
        "The programme features two capriccios, Rimsky-Korsakov’s Espagnol and Tchaikovsky’s Italien. Compare the instruments that take up the dance tunes."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-mechetina-pictures",
    "venueId": "msk-tchaikovsky-hall",
    "category": "concert",
    "title": [
      "Екатерина Мечетина. «Картинки с выставки»",
      "Ekaterina Mechetina plays Pictures at an Exhibition"
    ],
    "from": "2027-01-06",
    "to": "2027-01-06",
    "url": "https://meloman.ru/concert/kzch-2027-01-06/",
    "description": [
      [
        "В фортепианной сюите Мусоргского легко узнать возвращение «Прогулки». Екатерина Мечетина играет её в программе с музыкой Чайковского, Щедрина и Стравинского.",
        "Listen for each return of the Promenade in Mussorgsky’s piano suite. Ekaterina Mechetina pairs it with music by Tchaikovsky, Shchedrin and Stravinsky."
      ],
      [
        "У «Петрушки» в афише особая помета. Три фрагмента балета переложил для рояля сам Стравинский.",
        "The programme makes a point about Petrushka. Stravinsky himself transcribed the three movements from the ballet for piano."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-husbands-wives",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Мужья и жёны",
      "Husbands and Wives"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://mxat.ru/repertuar/show/husbands/",
    "description": [
      [
        "Друзья сообщают о своём разводе. Для тех, кто пришёл в гости, эта новость вскоре становится поводом присмотреться к собственному браку.",
        "Friends announce that they are getting divorced. Their guests soon find themselves taking a closer look at their own marriage."
      ],
      [
        "Константин Богомолов перенёс фильм Вуди Аллена на Основную сцену МХТ. Как меняется неловкая пауза, когда нельзя сменить крупный план?",
        "Konstantin Bogomolov adapts Woody Allen’s film for the theatre’s Main Stage. How does an awkward silence work when there is no cut to a close-up?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-pooh-readings",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Винни-Пуховские чтения",
      "Winnie-the-Pooh Readings"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://mxat.ru/repertuar/show/winnie/",
    "description": [
      [
        "На Малой сцене Евгений Гришковец устраивает конференцию вокруг одной книги. В центре внимания Винни-Пух Алана Милна в пересказе Бориса Заходера.",
        "Yevgeny Grishkovets turns the Small Stage into a conference devoted to one book, Boris Zakhoder’s Russian retelling of A. A. Milne’s Winnie-the-Pooh."
      ],
      [
        "Перед спектаклем попробуйте вспомнить первую реплику Пуха. Откуда вы её знаете, из книги, мультфильма или семейного чтения вслух?",
        "Try to remember Pooh’s opening line before the show. Did you learn it from a book, a cartoon or someone reading aloud to you?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-kesha-letters",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Люблю. Целую. Кеша. Все письма только о любви",
      "Love and Kisses, Kesha. Every Letter Is About Love"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://mxat.ru/repertuar/show/smoktunovsky100/",
    "description": [
      [
        "В письмах тридцатилетнего Иннокентия Смоктуновского к жене Суламифи актёр ещё только начинает свой путь. Их переписке посвящён спектакль на Новой сцене.",
        "Letters from a thirty-year-old Innokenty Smoktunovsky to his wife Sulamith catch the actor early in his career. Their correspondence is at the heart of this New Stage production."
      ],
      [
        "В программке указаны пьеса Александры Машуковой и мемуары актёра. Сопоставьте голос автора письма с голосом человека, который вспоминает те же годы.",
        "The credits list a play by Alexandra Mashukova and the actor’s memoirs. Compare the letter writer’s voice with the older man recalling those years."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-hamlet-goncharov",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Гамлет",
      "Hamlet"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://mxat.ru/repertuar/show/gamlet/",
    "description": [
      [
        "Режиссёр Андрей Гончаров читает Шекспира как семейную историю. В центре его «Гамлета» на Основной сцене борьба за внимание матери.",
        "Andrey Goncharov reads Shakespeare as a family story. A struggle for a mother’s attention lies at the heart of his Main Stage Hamlet."
      ],
      [
        "Попробуйте на время забыть титулы героев. В какой момент спор сына с матерью становится спором принца с королевой?",
        "Set aside the characters’ titles for a moment. When does an argument between a son and his mother become a dispute between a prince and a queen?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-central-park-west",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "350 Сентрал-парк Вест, Нью-Йорк, 10025",
      "350 Central Park West, New York, NY 10025"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://mxat.ru/repertuar/show/centralpark/",
    "description": [
      [
        "Сэм решает уйти от жены. Филлис, психоаналитик по профессии, уверена, что уже вычислила соперницу.",
        "Sam decides to leave his wife. Phyllis, a psychoanalyst, is convinced she has already identified her rival."
      ],
      [
        "Комедия Вуди Аллена идёт на Малой сцене в постановке Константина Богомолова. Отследите момент, когда стройная версия Филлис начинает рассыпаться.",
        "Konstantin Bogomolov directs Woody Allen’s comedy on the Small Stage. Watch for the moment when Phyllis’s neat explanation starts to unravel."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-elder-son",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Старший сын",
      "The Elder Son"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://mxat.ru/repertuar/show/elder_son/",
    "description": [
      [
        "Бусыгин выдаёт себя за сына незнакомого человека. В пьесе Александра Вампилова случайная выдумка оборачивается настоящей привязанностью.",
        "Busygin passes himself off as a stranger’s son. An invention born of chance turns into genuine affection in Alexander Vampilov’s play."
      ],
      [
        "Андрей Калинин ставит «Старшего сына» в двух действиях. Понаблюдайте, в какой момент Бусыгин сам начинает дорожить найденной семьёй.",
        "Andrey Kalinin directs this two-act production. Watch for the point at which Busygin begins to care about the family he has stumbled into."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-stoyanov-gorodki",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Игра в «Городки»",
      "Playing Gorodki"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://mxat.ru/repertuar/show/stoyanov/",
    "description": [
      [
        "В основе вечера на Малой сцене книга Юрия Стоянова. Её автор настаивает, что сам написал текст от первого до последнего слова.",
        "Yury Stoyanov’s book is the starting point for this Small Stage performance. Stoyanov stresses that he wrote every word himself."
      ],
      [
        "В подзаголовке спектакля стоят два глагола, «рассказывают» и «показывают». Попробуйте заметить, когда воспоминание превращается в сценку.",
        "The subtitle offers two verbs, telling and showing. Notice the moment a recollection turns into a scene."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-dust-tales",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Пыль да небыль",
      "Dust and Tall Tales"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://mxat.ru/repertuar/show/pyl-da-nebyl/",
    "description": [
      [
        "Пьеса Ивана Андреева выросла из детских воспоминаний о девяностых. Авторы спектакля на Новой сцене называют получившуюся историю мифом.",
        "Ivan Andreev’s play grew out of childhood memories of the 1990s. The makers of this New Stage production describe the result as a myth."
      ],
      [
        "У каждого зрителя свой набор примет десятилетия. Какая деталь выдаёт время действия раньше, чем его называют герои?",
        "Everyone remembers a decade differently. Which detail gives away the period before the characters name it?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-erdman-comedy",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Самоубийца. Комедия.",
      "The Suicide. A Comedy."
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://mxat.ru/repertuar/show/suicide/",
    "description": [
      [
        "Николай Эрдман читал пьесу Станиславскому ещё в 1931 году. МХТ вспоминает, что режиссёр смеялся до слёз и хотел поставить запрещённую тогда комедию.",
        "Nikolai Erdman read his play to Stanislavsky in 1931. The theatre recalls how the director laughed until he cried and sought to stage the banned comedy."
      ],
      [
        "Нынешняя афиша называет спектакль сатирической драмой в двух действиях. Где проходит граница между смехом в зале и тревогой за героя?",
        "The current billing describes a satirical drama in two acts. When does laughter in the room turn to concern for the protagonist?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-lady-dog",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "ДАМАСОБАЧКА",
      "LADYWITHADOG"
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://mxat.ru/repertuar/show/ladydog/",
    "description": [
      [
        "В чеховской «Даме с собачкой» супруги влюблённых упомянуты вскользь. Алексей Мизгирёв даёт им собственные роли в истории курортного романа.",
        "Chekhov mentions the lovers’ spouses only in passing in The Lady with the Dog. Alexey Mizgirev gives them stories of their own in this adaptation."
      ],
      [
        "На Малой сцене попробуйте взглянуть на одну встречу глазами двух пар. Какие подробности становятся заметны с другой стороны?",
        "On the Small Stage, try seeing a meeting through the eyes of both couples. Which details come into focus from the other side?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-moliere-bulgakov",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Кабала святош",
      "The Cabal of Hypocrites"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://mxat.ru/repertuar/show/kabala_svyatosh/",
    "description": [
      [
        "Булгаков написал о Мольере, чья жизнь зависит от королевской милости. В МХТ у самой пьесы непростая судьба. В 1936 году здесь прошла премьера, вскоре спектакль запретили.",
        "Bulgakov wrote about Molière’s dependence on royal favour. The play has its own troubled history at the Moscow Art Theatre. Its 1936 premiere was followed by a ban."
      ],
      [
        "На Основной сцене историю труппы и придворных интриг разыгрывают как трагифарс. Посмотрите, в какой момент актёрам приходится играть и за кулисами.",
        "The Main Stage production treats the troupe and its court intrigues as tragic farce. Look for the moment the players have to act offstage as well."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-kolya-krasotkin",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Коля Красоткин",
      "Kolya Krasotkin"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://mxat.ru/repertuar/show/kolya-krasotkin/",
    "description": [
      [
        "Целый спектакль на Малой сцене вырос из одной книги «Братьев Карамазовых». Постановка Максима Меламедова следует за героями «Мальчиков».",
        "A single book within The Brothers Karamazov supplies an entire Small Stage production. Maxim Melamedov follows the children in the section called The Boys."
      ],
      [
        "Подзаголовок «Ода детству» предлагает перечитать Достоевского с позиции Коли. Что в поведении взрослых кажется странным, если смотреть его глазами?",
        "The subtitle, An Ode to Childhood, suggests rereading Dostoevsky from Kolya’s perspective. Which adult habits seem strange through his eyes?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-strindberg-autumn",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Осень",
      "Autumn"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://mxat.ru/repertuar/show/strindberg/",
    "description": [
      [
        "Муж и жена прожили вместе десять лет. Герои рассказа Августа Стриндберга пытаются вернуть то чувство, с которого начался их брак.",
        "A couple have spent ten years together. In August Strindberg’s short story they try to recover the feeling that first brought them together."
      ],
      [
        "В спектакле Андрея Гончарова на Новой сцене присмотритесь к повседневным жестам. Какие из них супруги, кажется, знают заранее?",
        "In Andrey Goncharov’s New Stage production, watch the couple’s everyday gestures. Which of them can each partner already predict?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-far-rainbow",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Далёкая Радуга",
      "Far Rainbow"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://mxat.ru/repertuar/show/rainbow/",
    "description": [
      [
        "Повесть Аркадия и Бориса Стругацких попала на Малую сцену МХТ. Режиссёр Андрей Гончаров взялся за научную фантастику.",
        "Arkady and Boris Strugatsky’s novella comes to the theatre’s Small Stage. Director Andrey Goncharov takes on science fiction."
      ],
      [
        "Читатель сам представляет себе далёкую планету. Обратите внимание, какой звук или предмет первым задаёт её масштаб на сцене.",
        "On the page, readers imagine the distant planet for themselves. Which sound or object first establishes its scale in the theatre?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-covid-summer",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Жаркое ковидное лето",
      "A Hot Covid Summer"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://mxat.ru/repertuar/show/covid_summer/",
    "description": [
      [
        "У Ярославы Пулинович одно лето делят три поколения. Бабушка изучает Достоевского, мать увлечена коучингом, дочери Даше тринадцать.",
        "Three generations share a summer in Yaroslava Pulinovich’s play. A grandmother studies Dostoevsky, her daughter is keen on coaching and young Dasha is thirteen."
      ],
      [
        "В спорах на Новой сцене вслушайтесь в слова, которыми каждая из троих объясняет происходящее. У кого получается услышать собеседницу?",
        "Listen to the language each woman uses in their New Stage arguments. Which of the three manages to hear the others?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-omon-ra",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Омон Ра",
      "Omon Ra"
    ],
    "from": "2026-12-21",
    "to": "2026-12-21",
    "url": "https://mxat.ru/repertuar/show/omon/",
    "description": [
      [
        "Герой первого романа Виктора Пелевина с детства мечтает о полёте. Омон Кривомазов берёт позывной Ра в честь древнеегипетского бога.",
        "The hero of Victor Pelevin’s first novel dreams of flying from childhood. Omon Krivomazov takes his call sign, Ra, from the ancient Egyptian god."
      ],
      [
        "Театр называет постановку сказкой о романтиках неба. Понаблюдайте, сколько пространства для полёта оставляет воображению Малая сцена.",
        "The theatre calls this a fairy tale about dreamers of the sky. How much room does the Small Stage leave for an imaginary flight?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-passing-goose",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "Пролётный гусь",
      "The Passing Goose"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://mxat.ru/repertuar/show/goose/",
    "description": [
      [
        "Марина Брусникина соединила два рассказа Виктора Астафьева. К «Пролётному гусю» на Малой сцене присоединяется «Бабушкин праздник».",
        "Marina Brusnikina brings together two stories by Viktor Astafyev. The Passing Goose shares the Small Stage with Grandmother’s Celebration."
      ],
      [
        "Спектакль посвящён памяти писателя. Вспомните после показа, какая деталь связывает семейное торжество и одиночество в этих рассказах.",
        "The production is dedicated to the writer’s memory. After the performance, recall a detail that connects family celebration and solitude in the two stories."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-chukokkala",
    "venueId": "msk-mhat-chekhov",
    "category": "performance",
    "title": [
      "«Чукоккала». Лаборатория «АРТХАБ»",
      "Chukokkala at the ArtHub Laboratory"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://mxat.ru/repertuar/show/chukokkala-laboratoriya-artkhab/",
    "description": [
      [
        "В рукописном альманахе Корнея Чуковского гости оставляли рисунки, стихи и шутки. Алеся Некрасова превратила эту гостевую книгу в сценический эскиз.",
        "Visitors to Korney Chukovsky’s home left drawings, verse and jokes in his handwritten almanac. Alesya Nekrasova turns the guest book into a stage sketch."
      ],
      [
        "На Новой сцене авторы воображают, кто ещё мог заглянуть на дачу к писателю. Для своей компании придумайте одну запись в такой альбом.",
        "On the New Stage the artists imagine who else might have visited the writer’s dacha. Think of an entry your group would leave in the album."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-don-quixote",
    "venueId": "msk-theatre-of-nations",
    "category": "performance",
    "title": [
      "Дон Кихот",
      "Don Quixote"
    ],
    "from": "2026-12-17",
    "to": "2026-12-18",
    "url": "https://theatreofnations.ru/performances/don-kihot",
    "description": [
      [
        "Тимофей Трибунцев играет Дон Кихота в постановке Антона Фёдорова. Основа спектакля на Основной сцене — роман Сервантеса.",
        "Timofey Tribuntsev plays Don Quixote in Anton Fyodorov’s Main Stage adaptation of Cervantes."
      ],
      [
        "Благородный рыцарь пытается переделать мир по образцу любимых книг. В какой момент его упрямство начинает мешать тем, кому он хотел помочь?",
        "The knight wants to remake the world in the image of his favourite books. When does his determination get in the way of those he means to help?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatreofnations.ru/events/?date_start=2026-12-01&date_end=2026-12-31"
  },
  {
    "id": "msk-execution",
    "venueId": "msk-theatre-of-nations",
    "category": "performance",
    "title": [
      "Казнь",
      "The Execution"
    ],
    "from": "2026-12-18",
    "to": "2026-12-20",
    "url": "https://theatreofnations.ru/performances/kazn",
    "description": [
      [
        "На Малой сцене Сойжин Жамбалова ставит роман Марины и Сергея Дяченко. Это первая работа режиссёра в Театре Наций.",
        "Soyzhin Zhambalova stages Marina and Sergey Dyachenko’s novel on the Small Stage. It marks her Theatre of Nations debut."
      ],
      [
        "В вымышленном мире романа бессмертие доступно каждому, а смерть стала наградой. Попробуйте уловить, как меняется смысл слова «приговор».",
        "In the novel’s imagined world everyone can live forever, while death has become a reward. Listen for the changing meaning of the word “sentence”."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatreofnations.ru/events/?date_start=2026-12-01&date_end=2026-12-31"
  },
  {
    "id": "msk-cabaret",
    "venueId": "msk-theatre-of-nations",
    "category": "performance",
    "title": [
      "Кабаре",
      "Cabaret"
    ],
    "from": "2026-12-27",
    "to": "2026-12-30",
    "url": "https://theatreofnations.ru/performances/kabare",
    "description": [
      [
        "Евгений Писарев переносит зрителей в Берлин последних лет Веймарской республики. У музыкальной драмы на Основной сцене длинная литературная родословная.",
        "Evgeny Pisarev takes the audience to Berlin in the final years of the Weimar Republic. The Main Stage musical drama has a long literary pedigree."
      ],
      [
        "За либретто Джо Мастероффа стоят пьеса Джона Ван Друтена и рассказы Кристофера Ишервуда. Вглядитесь в костюмы и обстановку клуба в поисках примет тридцатых.",
        "Joe Masteroff’s book draws on a play by John Van Druten and stories by Christopher Isherwood. Look for signs of the 1930s in the club’s costumes and furnishings."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatreofnations.ru/events/?date_start=2026-12-01&date_end=2026-12-31"
  },
  {
    "id": "msk-blue-blue-bird",
    "venueId": "msk-theatre-of-nations",
    "category": "performance",
    "title": [
      "Синяя синяя птица",
      "The Blue Blue Bird"
    ],
    "from": "2027-01-05",
    "to": "2027-01-07",
    "url": "https://theatreofnations.ru/performances/sinyaya-sinyaya-ptitsa",
    "description": [
      [
        "В семейном мюзикле Олега Глушкова Матильда отправляется выручать брата. В дорогу она берёт игрушечного медведя Тиделя.",
        "In Oleg Glushkov’s family musical, Matilda sets off to rescue her brother. Her travelling companion is a teddy bear named Tidel."
      ],
      [
        "Среди встречных есть оркестр заводных обезьянок и Синий павлин. Попробуйте догадаться, кому из них доверено хранить время.",
        "An orchestra of wind-up monkeys and a blue peacock cross their path. Which of them has been entrusted with keeping time?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatreofnations.ru/events/?date_start=2027-01-01&date_end=2027-01-31"
  },
  {
    "id": "msk-vassa",
    "venueId": "msk-theatre-of-nations",
    "category": "performance",
    "title": [
      "Васса",
      "Vassa"
    ],
    "from": "2027-01-09",
    "to": "2027-01-10",
    "url": "https://theatreofnations.ru/performances/vassa",
    "description": [
      [
        "Константин Стешик написал новую версию «Вассы Железновой» Максима Горького. В центре истории семья владелицы судоходной компании.",
        "Konstantin Steshik revisits Maxim Gorky’s Vassa Zheleznova. The story centres on the family of a woman who runs a shipping company."
      ],
      [
        "Вассу Борисовну в спектакле играет Юлия Пересильд. Прислушайтесь к тому, как деловая речь героини проникает в разговоры с близкими.",
        "Yulia Peresild plays Vassa Borisovna. Listen for the way the language of the business enters her conversations with the family."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatreofnations.ru/events/?date_start=2027-01-01&date_end=2027-01-31"
  },
  {
    "id": "msk-gergiev-cinderella",
    "venueId": "msk-zaryadye-hall",
    "category": "concert",
    "title": [
      "Оркестр двух театров. «Золушка» и «Весна священная»",
      "Two theatres, one orchestra. Cinderella and The Rite of Spring"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://zaryadyehall.ru/events/zaradys/10745/",
    "description": [
      [
        "В «Зарядье» Валерий Гергиев дирижирует объединённым оркестром Мариинского и Большого театров. Концерт начинается в 18:00.",
        "Valery Gergiev conducts the combined Mariinsky and Bolshoi orchestras at Zaryadye. The concert starts at 6 pm."
      ],
      [
        "У двух балетов здесь разная форма. Из «Золушки» Прокофьева составлена сюита, у Стравинского в программе значится музыка «Весны священной».",
        "The programme presents the two ballets in different forms. It lists a suite from Prokofiev’s Cinderella alongside Stravinsky’s music for The Rite of Spring."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-zimovets-seasons",
    "venueId": "msk-zaryadye-hall",
    "category": "concert",
    "title": [
      "Времена года. Джазовая версия",
      "The Seasons in Jazz"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://zaryadyehall.ru/events/festival/10156/",
    "description": [
      [
        "Петербургский пианист Андрей Зимовец и его секстет играют «Времена года» Чайковского. Начало в 19:00.",
        "St Petersburg pianist Andrey Zimovets and his sextet perform Tchaikovsky’s The Seasons at 7 pm."
      ],
      [
        "В оригинале весь год проходит за одним роялем. Здесь в разговор вступают труба, тромбон и тенор-саксофон, а ритм держат контрабас и ударные.",
        "In the original cycle a single piano carries the whole year. Here trumpet, trombone and tenor saxophone join the conversation over double bass and drums."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-poetoria",
    "venueId": "msk-zaryadye-hall",
    "category": "concert",
    "title": [
      "«Поэтория» Родиона Щедрина",
      "Rodion Shchedrin’s Poetoria"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://zaryadyehall.ru/events/zaradys/10746/",
    "description": [
      [
        "Евгений Миронов читает стихи Андрея Вознесенского, партию меццо-сопрано исполняет Екатерина Сергеева. В «Поэтории» Щедрина поэт выступает как солист концерта.",
        "Evgeny Mironov reads Andrey Voznesensky’s verse alongside mezzo-soprano Ekaterina Sergeeva. Shchedrin’s Poetoria casts the poet as a concerto soloist."
      ],
      [
        "Под управлением Валерия Гергиева выступают хоры и объединённый оркестр Мариинского и Большого театров. В программе также сюита из «Конька-Горбунка».",
        "The Mariinsky and Bolshoi choirs and combined orchestra perform under Valery Gergiev. The programme also features a suite from The Little Humpbacked Horse."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-winter-dreams",
    "venueId": "msk-zaryadye-hall",
    "category": "concert",
    "title": [
      "Филипп Копачевский. Вечер Чайковского",
      "Philipp Kopachevsky plays Tchaikovsky"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://zaryadyehall.ru/events/festival/9908/",
    "description": [
      [
        "Два первых номера в разных жанрах. До антракта Филипп Копачевский играет Первый фортепианный концерт Чайковского.",
        "Two firsts in different genres. Before the interval Philipp Kopachevsky plays Tchaikovsky’s First Piano Concerto."
      ],
      [
        "Во втором отделении Боян Суджич дирижирует Первой симфонией «Зимние грёзы». На сцене Большой симфонический оркестр имени Чайковского.",
        "In the second half Bojan Suđić conducts the Tchaikovsky Symphony Orchestra in the First Symphony, Winter Daydreams."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "msk-benois-2025",
    "venueId": "msk-bolshoi-historic",
    "category": "performance",
    "title": [
      "«Бенуа де ла Данс». Гала номинантов 2025 года",
      "Benois de la Danse 2025 nominees’ gala"
    ],
    "from": "2025-06-17",
    "to": "2025-06-17",
    "url": "https://benois.theatre.ru/2025/",
    "description": [
      [
        "На Исторической сцене Большого театра открыли фестиваль памяти Юрия Григоровича. Основателю программы посмертно присудили приз «За жизнь в искусстве».",
        "The Historic Stage of the Bolshoi hosted the opening of a festival dedicated to Yuri Grigorovich. Its founder received a posthumous lifetime achievement award."
      ],
      [
        "Концерт номинантов и церемонию награждения вели Анастасия Меськова и Вадим Верник. Выступление лауреатов разных лет состоялось на следующий день.",
        "Anastasia Meskova and Vadim Vernik hosted the nominees’ gala and prize ceremony. Winners from earlier editions performed the following day."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://benois.theatre.ru/massmedia/news/#36622"
  },
  {
    "id": "msk-benois-2024",
    "venueId": "msk-bolshoi-historic",
    "category": "performance",
    "title": [
      "Звёзды «Бенуа де ла Данс». Гала лауреатов разных лет, 2024",
      "Benois de la Danse 2024 gala of past winners"
    ],
    "from": "2024-06-26",
    "to": "2024-06-26",
    "url": "https://benois.theatre.ru/history/2024/",
    "description": [
      [
        "Во второй вечер фестиваля на Историческую сцену вышли обладатели приза разных лет. Оркестром Большого театра дирижировал Антон Гришанин.",
        "Winners from several editions took the Historic Stage on the second evening of the festival. Anton Grishanin conducted the Bolshoi Theatre Orchestra."
      ],
      [
        "В архиве фестиваля две соседние даты отмечают разные программы. Награды вручали 25 июня, концерт прежних лауреатов прошёл 26 июня.",
        "The festival archive separates two consecutive dates. The awards were presented on 25 June and the gala of previous winners followed on 26 June."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://benois.theatre.ru/massmedia/news/#36129"
  },
  {
    "id": "msk-maryas-field",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Марьино поле",
      "Marya’s Field"
    ],
    "from": "2026-12-03",
    "to": "2026-12-04",
    "url": "https://electrotheatre.ru/repertoire/spectacle/1270",
    "description": [
      [
        "Роман Дробот поставил пьесу Олега Богаева на Основной сцене Электротеатра. Её героини живут в ожидании, которому давно потерян счёт.",
        "Roman Drobot stages Oleg Bogaev’s play on the Electrotheatre’s Main Stage. Its women have been waiting longer than they can measure."
      ],
      [
        "Граница сна и яви на Марьином поле подвижна. Попробуйте назвать первую деталь, с которой привычное течение времени нарушается.",
        "The line between dream and waking shifts in Marya’s Field. Which detail first suggests that time has slipped out of its usual course?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-03"
  },
  {
    "id": "msk-ostrovsky-cat",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Не всё коту масленица",
      "Every Day Is Not a Holiday"
    ],
    "from": "2026-12-06",
    "to": "2026-12-06",
    "url": "https://electrotheatre.ru/repertoire/spectacle/836",
    "description": [
      [
        "Павел Кравец обращается к комедии Александра Островского на Малой сцене. В центре конфликта молодой приказчик и его богатый хозяин.",
        "Pavel Kravets brings Alexander Ostrovsky’s comedy to the Small Stage. A young clerk and his wealthy employer are at the centre of the conflict."
      ],
      [
        "Название пьесы взято из пословицы. Кто из героев мог бы произнести её первым и кому эти слова адресованы к финалу?",
        "The Russian title comes from a proverb. Who might say it first, and whom does it describe by the end?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-06"
  },
  {
    "id": "msk-mother-and-me",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Про мою маму и про меня",
      "About My Mother and Me"
    ],
    "from": "2026-12-12",
    "to": "2026-12-12",
    "url": "https://electrotheatre.ru/repertoire/spectacle/334",
    "description": [
      [
        "Елена Морозова поставила пьесу Елены Исаевой. Спектакль на Малой сцене посвящён памяти Елены Греминой и Михаила Угарова.",
        "Elena Morozova directs Elena Isaeva’s play. The Small Stage performance honours the memory of Elena Gremina and Mikhail Ugarov."
      ],
      [
        "В биографии текста есть три точки. Первую читку показали на «Любимовке» в 2003 году, затем пьеса шла в Театре.doc, теперь её представляет Электротеатр.",
        "The play was first read at Lyubimovka in 2003. A long run at Teatr.doc followed before the production reached the Electrotheatre."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-12"
  },
  {
    "id": "msk-idiotology",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Идиотология",
      "Idiotology"
    ],
    "from": "2026-12-16",
    "to": "2026-12-17",
    "url": "https://electrotheatre.ru/repertoire/spectacle/71",
    "description": [
      [
        "Клим Козинский сводит на Малой сцене роман «Идиот» Достоевского и «Монадологию» Лейбница. Философский текст написан в 1714 году.",
        "Klim Kozinsky brings Dostoevsky’s The Idiot together with Leibniz’s Monadology on the Small Stage. The philosophical text dates to 1714."
      ],
      [
        "Название спектакля даёт ключ к монтажу. Попробуйте на слух определить, где голос героя романа уступает место рассуждению философа.",
        "The title hints at the splice between the two books. Listen for the point at which a fictional character gives way to a philosopher’s argument."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-16"
  },
  {
    "id": "msk-life-of-planets",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Из жизни планет",
      "From the Life of the Planets"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://electrotheatre.ru/repertoire/spectacle/748",
    "description": [
      [
        "Олег Нестеров и группа «Мегаполис» сочинили музыкальное посвящение неснятым фильмам шестидесятых. Спектакль поставил Денис Азаров.",
        "Oleg Nesterov and the band Megapolis pay musical tribute to films that never went into production in the 1960s. Denis Azarov directs."
      ],
      [
        "Как придумать звук для картины, которой нет на экране? Сравните с друзьями, какие кадры возникли у каждого под одну и ту же музыку.",
        "How do you score a film that was never made? Compare the shots each of you imagined while listening to the same music."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-19"
  },
  {
    "id": "msk-christmas-memory",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Воспоминание об одном Рождестве",
      "A Christmas Memory"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://electrotheatre.ru/repertoire/spectacle/1275",
    "description": [
      [
        "Дружок, Подружка и пёс Королёк готовят рождественские пироги. На Малой сцене Электротеатра рассказ Трумена Капоте поставила Ира Михеева.",
        "Buddy, his friend and their dog embark on their annual round of Christmas baking. Ira Mikheeva directs Truman Capote’s story on the Small Stage."
      ],
      [
        "Среди получателей есть и близкие, и совершенно незнакомые люди. Вспомните после спектакля, как герои выбирают адресатов.",
        "Some of the gifts go to loved ones, others to complete strangers. After the show, recall how the pair choose the recipients."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2026-12#day-2026-12-31"
  },
  {
    "id": "msk-bunin",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Бунин",
      "Bunin"
    ],
    "from": "2027-01-14",
    "to": "2027-01-15",
    "url": "https://electrotheatre.ru/repertoire/spectacle/19",
    "description": [
      [
        "Режиссёр Любимая Светлана собрала спектакль из рассказов Ивана Бунина о любви. Постановка входит в проект «Золотой осел».",
        "Director Lyubimaya Svetlana draws on Ivan Bunin’s stories of love. The production belongs to the Golden Ass project."
      ],
      [
        "В разных историях возвращается предчувствие потери. Сравните, какой предмет или реплика выдают его раньше самих героев.",
        "A sense of impending loss keeps returning. Compare the objects or turns of phrase that reveal it before the characters do."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2027-01#day-2027-01-14"
  },
  {
    "id": "msk-cod-roe",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Икра трески",
      "Cod Roe"
    ],
    "from": "2027-01-16",
    "to": "2027-01-17",
    "url": "https://electrotheatre.ru/repertoire/spectacle/961",
    "description": [
      [
        "Выпускник консерватории и его мать-бухгалтер делят однокомнатную квартиру. Пьесу Марии Манич на Малой сцене поставил Игорь Макаров.",
        "A conservatory graduate shares a one-room flat with his mother, an accountant. Igor Makarov directs Maria Manich’s play on the Small Stage."
      ],
      [
        "Среди примет этого жилья есть вечно гаснущая газовая колонка. Какие ещё бытовые мелочи задают ритм разговору матери и сына?",
        "A water heater that keeps going out is a fixture of the flat. What other domestic details set the rhythm of the conversation between mother and son?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2027-01#day-2027-01-16"
  },
  {
    "id": "msk-cricket",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Сверчок",
      "The Cricket"
    ],
    "from": "2027-01-21",
    "to": "2027-01-22",
    "url": "https://electrotheatre.ru/repertoire/spectacle/621",
    "description": [
      [
        "Марфа Горвиц ставит сказки Тоона Теллегена в переводе Ирины Лейк. В афише Основной сцены у спектакля стоит отметка 18+.",
        "Marfa Gorvits directs Toon Tellegen’s tales in Irina Leyk’s translation. The theatre lists this Main Stage production for ages 18 and over."
      ],
      [
        "У лесных обитателей здесь будни съёмочной группы. Понаблюдайте, какие человеческие привычки выдают белку, слона и жука.",
        "The woodland creatures face the daily grind of a film crew. Which human habits do you recognise in the squirrel, elephant and beetle?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2027-01#day-2027-01-21"
  },
  {
    "id": "msk-life-is-a-dream",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Жизнь есть сон",
      "Life Is a Dream"
    ],
    "from": "2027-01-28",
    "to": "2027-01-28",
    "url": "https://electrotheatre.ru/repertoire/spectacle/812",
    "description": [
      [
        "Пьесу Педро Кальдерона де ла Барки поставила Наталья Менендес. Это совместная работа Электротеатра и мадридского Teatro Español.",
        "Natalia Menéndez directs Pedro Calderón de la Barca’s play in a collaboration between the Electrotheatre and Madrid’s Teatro Español."
      ],
      [
        "Русский стихотворный перевод Наталья Ванханен подготовила по заказу театра. Вслушайтесь, как ритм стиха меняется в споре и в монологе.",
        "Natalia Vanhanen made a new Russian verse translation for the theatre. Listen to the rhythm of an argument and compare it with a soliloquy."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2027-01#day-2027-01-28"
  },
  {
    "id": "msk-talents-admirers",
    "venueId": "msk-stanislavsky-electrotheatre",
    "category": "performance",
    "title": [
      "Таланты и поклонники",
      "Talents and Admirers"
    ],
    "from": "2027-01-30",
    "to": "2027-01-31",
    "url": "https://electrotheatre.ru/repertoire/spectacle/324",
    "description": [
      [
        "В комедии Островского 1881 года актриса Негина выбирает между любовью и сценой. Постановка Ольги Великановой идёт на Малой сцене Электротеатра.",
        "In Ostrovsky’s 1881 comedy, the actress Negina faces a choice between love and the stage. Olga Velikanova directs on the Small Stage."
      ],
      [
        "Разделите персонажей на тех, кто платит за билет, и тех, кто решает судьбу спектакля. Когда эти две роли совпадают?",
        "Separate those who pay for a ticket from those who decide a show’s fate. When do the two roles coincide?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://electrotheatre.ru/playbill/?month=2027-01#day-2027-01-30"
  },
  {
    "id": "msk-arcadia",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Аркадия",
      "Arcadia"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://fomenki.ru/performance/arcadia/",
    "description": [
      [
        "В одной комнате загородного дома в Дербишире Том Стоппард свёл два столетия. Современные исследователи пытаются понять, что случилось здесь в начале XIX века.",
        "Tom Stoppard brings two centuries together in a single room in a Derbyshire country house. Modern researchers try to work out what happened there in the early nineteenth century."
      ],
      [
        "Режиссёр Евгений Каменькович и художник Алексей Трегубов оставляют зрителю задачу. Какие предметы связывают эпохи, а какие вводят учёных в заблуждение?",
        "Director Evgeny Kamenkovich and designer Alexey Tregubov leave the audience a puzzle. Which objects connect the periods and which lead the scholars astray?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-king-lear",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Король Лир",
      "King Lear"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://fomenki.ru/performance/king_lear/",
    "description": [
      [
        "Евгений Каменькович ставит трагедию Шекспира в переводе Осии Сороки. Сценическая версия Мастерской насчитывает пять актов и двадцать шесть сцен.",
        "Evgeny Kamenkovich directs Shakespeare’s tragedy in Osia Soroka’s translation. The theatre’s adaptation spans five acts and twenty-six scenes."
      ],
      [
        "Сценографию придумал Александр Боровский, костюмы — Мария Боровская. Поищите знаки королевской власти, которые исчезают по мере странствий Лира.",
        "Alexander Borovsky designed the set and Maria Borovskaya the costumes. Follow the emblems of royal power that fall away as Lear wanders."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-fomenko-on-love",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "О любви (5 пудов любви, 22 несчастья, 33 истерики)",
      "On Love (5 Poods of Love, 22 Misfortunes, 33 Fits of Hysteria)"
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://fomenki.ru/performance/aboutlove/",
    "description": [
      [
        "Полина Агуреева собрала спектакль из разных сочинений Чехова. Проект возник в сотрудничестве с московским Зимним фестивалем искусств Юрия Башмета.",
        "Polina Agureeva draws on several works by Chekhov in a collaboration with Yuri Bashmet’s Winter Arts Festival in Moscow."
      ],
      [
        "В названии любовь измеряют пудами, а несчастья считают поштучно. Какая сцена заставит вас поспорить о том, комедия это или драма?",
        "The title weighs love in old Russian units and counts misfortunes one by one. Which scene might divide your group over whether this is comedy or drama?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-riverside",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Приречная страна",
      "Riverside Country"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://fomenki.ru/performance/riverside/",
    "description": [
      [
        "В Малом зале Новой сцены живут мечтатель Простодурсен, певунья Октава и мудрая Каменная Куропатка. Полина Айрапетова ставит Руне Белсвика в переводе Ольги Дробот.",
        "Dreamer Dustefjerten, singer Octavia and a wise stone partridge inhabit the New Stage’s Small Hall. Polina Ayrapetova directs Rune Belsvik’s stories in Olga Drobot’s Russian translation."
      ],
      [
        "У каждого жителя своя привычка и своя интонация. Попробуйте после спектакля угадать героя по одной реплике, не называя имени.",
        "Each inhabitant has a particular habit and tone of voice. After the play, try to identify a character from a single line without giving the name."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-chaillot",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Безумная из Шайо",
      "The Madwoman of Chaillot"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://fomenki.ru/performance/chaillot2013/",
    "description": [
      [
        "В афише пьесы Жана Жироду указаны два режиссёра с разными задачами. Пётр Фоменко создал постановку, Кирилл Пирогов её возобновил.",
        "The credits for Jean Giraudoux’s play distinguish two directors’ roles. Pyotr Fomenko created the production and Kirill Pirogov staged its revival."
      ],
      [
        "У восстановленного спектакля есть собственная дата премьеры, 17 марта 2013 года. Сравните её с датой декабрьского показа в репертуаре.",
        "The revival has its own opening date, 17 March 2013. Compare that date with the December performance on the theatre’s calendar."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-comedy-tragedy",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Комедия о трагедии. По репетициям Петра Фоменко",
      "A Comedy About a Tragedy. From Pyotr Fomenko’s Rehearsals"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://fomenki.ru/performance/godunov/",
    "description": [
      [
        "Зимой 2010–2011 годов Пётр Фоменко читал с труппой пушкинского «Бориса Годунова». Театр сохранил записи этих встреч.",
        "During the winter of 2010–11 Pyotr Fomenko read Pushkin’s Boris Godunov with the company. The theatre preserved recordings of those sessions."
      ],
      [
        "На сцене замечания режиссёра прерывают и меняют ход пушкинской драмы. Проследите, что происходит с одной фразой после подсказки из архива.",
        "The director’s comments interrupt and reshape Pushkin’s drama on stage. Follow a single line as it changes in response to a cue from the archive."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-cherry-orchard",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Вишнёвый сад",
      "The Cherry Orchard"
    ],
    "from": "2026-12-21",
    "to": "2026-12-21",
    "url": "https://fomenki.ru/performance/cherryorchard/",
    "description": [
      [
        "В постановке Ивана Поповски «Вишнёвый сад» сохраняет чеховское жанровое определение. В афише значится комедия в четырёх действиях.",
        "Ivan Popovski keeps Chekhov’s own description of The Cherry Orchard. The playbill calls it a comedy in four acts."
      ],
      [
        "Поповски делит с Ниной Бачун работу художника. Где в пространстве усадьбы ещё живёт прошлое, а где уже заметны следы будущего?",
        "Popovski shares the design credit with Nina Bačun. Which parts of the estate still belong to the past and where can you see its future?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-midsummer-dream",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Сон в летнюю ночь",
      "A Midsummer Night’s Dream"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://fomenki.ru/performance/dream/",
    "description": [
      [
        "Елена любит Деметрия, Деметрий влюблён в Гермию, а Гермия и Лисандр выбрали друг друга. С этой расстановки начинается шекспировская путаница.",
        "Helena loves Demetrius, Demetrius loves Hermia, and Hermia and Lysander have chosen one another. That is where Shakespeare’s tangle begins."
      ],
      [
        "В постановке Ивана Поповски следите каждый за одним влюблённым. Сравните, сколько раз к финалу меняется направление его взгляда.",
        "In Ivan Popovski’s production, let each friend follow one of the lovers. Compare how often each character’s gaze changes direction by the end."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-cyrano",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Сирано де Бержерак",
      "Cyrano de Bergerac"
    ],
    "from": "2026-12-23",
    "to": "2026-12-23",
    "url": "https://fomenki.ru/performance/syrano/",
    "description": [
      [
        "Евгений Каменькович ставит пьесу Эдмона Ростана в переводе Елены Баевской. Театр определяет жанр как признание в любви в пяти картинах.",
        "Evgeny Kamenkovich directs Edmond Rostand’s play in Elena Baevskaya’s translation. The theatre calls it a declaration of love in five scenes."
      ],
      [
        "Сирано умеет владеть словом и боится показаться смешным перед Роксаной. Кому она приписывает слова, которыми восхищается?",
        "Cyrano has a gift for words but fears looking ridiculous in front of Roxane. Whom does she credit for the words she so admires?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-war-peace",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Война и мир. Начало романа",
      "War and Peace. The Beginning of the Novel"
    ],
    "from": "2026-12-24",
    "to": "2026-12-24",
    "url": "https://fomenki.ru/performance/warandpeace/",
    "description": [
      [
        "Для постановки Пётр Фоменко выбрал первые страницы толстовского романа. В репертуаре спектакль с февраля 2001 года.",
        "Pyotr Fomenko chose the opening of Tolstoy’s novel for the stage. The production dates to February 2001."
      ],
      [
        "В программке рядом с художником Владимиром Максимовым и автором костюмов Марией Даниловой указана отдельная партия рояля за сценой. Когда музыка меняет ход светской беседы?",
        "Alongside set designer Vladimir Maximov and costume designer Maria Danilova, the credits list an offstage piano. When does the music change the course of polite conversation?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-fomenko-seagull",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Чайка",
      "The Seagull"
    ],
    "from": "2026-12-25",
    "to": "2026-12-25",
    "url": "https://fomenki.ru/performance/seagull/",
    "description": [
      [
        "Кирилл Пирогов поставил чеховскую «Чайку» на Новой сцене. Над пространством спектакля работал Николай Симонов, над костюмами — Мария Данилова.",
        "Kirill Pirogov directs Chekhov’s The Seagull on the New Stage. Nikolay Simonov designed the set and Maria Danilova the costumes."
      ],
      [
        "В начале пьесы зрители собираются смотреть спектакль Треплева. Попробуйте следить за теми, кто сидит перед его сценой. Как рано они выдают своё мнение?",
        "At the start of the play a group gathers to watch Treplev’s production. Watch the spectators in front of his stage. How soon do they give away their opinions?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-wolves-sheep",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Волки и овцы",
      "Wolves and Sheep"
    ],
    "from": "2026-12-26",
    "to": "2026-12-26",
    "url": "https://fomenki.ru/performance/wolves2023/",
    "description": [
      [
        "Комедию Островского Пётр Фоменко поставил в 1992 году. С сентября 2023 года Мастерская играет её обновлённым составом.",
        "Pyotr Fomenko staged Ostrovsky’s comedy in 1992. The Workshop has performed it with a renewed cast since September 2023."
      ],
      [
        "В карточке спектакля сохранилась дата первой премьеры. Для разговора об актёрах конкретного вечера откройте ещё и состав на 26 декабря.",
        "The production page retains its original opening date. To discuss the actors on this particular evening, check the cast for 26 December as well."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-theatrical-novel",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Театральный роман (Записки покойника)",
      "A Theatrical Novel (Notes of a Dead Man)"
    ],
    "from": "2026-12-27",
    "to": "2026-12-27",
    "url": "https://fomenki.ru/performance/theatre/",
    "description": [
      [
        "Пётр Фоменко и Кирилл Пирогов превратили прозу Михаила Булгакова в мистификацию в двух частях. Декорации создал Владимир Максимов.",
        "Pyotr Fomenko and Kirill Pirogov turn Mikhail Bulgakov’s prose into a theatrical hoax in two parts. Vladimir Maximov designed the set."
      ],
      [
        "В романе автор впервые попадает за кулисы собственного спектакля. Какие правила театральной жизни он понимает совсем иначе, чем люди вокруг?",
        "The author in the novel finds himself backstage at his own play for the first time. Which rules of theatre life does he understand differently from those around him?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-adams-will",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Завещание Чарльза Адамса, или Дом семи повешенных",
      "The Will of Charles Adams, or The House of Seven Hanged Men"
    ],
    "from": "2026-12-28",
    "to": "2026-12-29",
    "url": "https://fomenki.ru/performance/adams/",
    "description": [
      [
        "Прототипом героя Сергея Плотова стал карикатурист Чарльз Аддамс. Режиссуру и хореографию взял на себя Олег Глушков.",
        "Cartoonist Charles Addams inspired the hero of Sergey Plotov’s play. Oleg Glushkov directs and choreographs the production."
      ],
      [
        "В числе источников авторы называют немое кино и детективы Хичкока. Какими движениями актёры могут создать напряжение без единой реплики?",
        "The artists cite silent film and Hitchcock’s thrillers among their influences. Which movements can build suspense without a single line of dialogue?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-masha-vitya",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Новогоднее приключение Маши и Вити",
      "Masha and Vitya’s New Year Adventure"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://fomenki.ru/performance/mashavitya/",
    "description": [
      [
        "Витя верит науке, Маша — чудесам. В спектакле Фёдора Малышева обоим предстоит встретиться с Бабой-ягой и Лешим.",
        "Vitya puts his trust in science and Masha in miracles. Both meet Baba Yaga and the forest spirit Leshy in Fyodor Malyshev’s production."
      ],
      [
        "В Малом зале Новой сцены звучит музыка Геннадия Гладкова. Прислушайтесь, как она подсказывает появление сказочных гостей.",
        "Gennady Gladkov’s music fills the New Stage’s Small Hall. Listen for the way it heralds the arrival of the fairy-tale visitors."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-stepanchikovo",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Село Степанчиково и его обитатели",
      "The Village of Stepanchikovo and Its Inhabitants"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://fomenki.ru/performance/stepanchikovo/",
    "description": [
      [
        "Иван Поповски ставит Достоевского как фантасмагорию в двух действиях. Художник Мария Трегубова создаёт на сцене мир усадьбы Степанчиково.",
        "Ivan Popovski stages Dostoevsky as a two-act phantasmagoria. Designer Maria Tregubova creates the world of the Stepanchikovo estate."
      ],
      [
        "На словах главным в доме остаётся хозяин. Проследите, кто на деле распоряжается временем и вниманием всех обитателей.",
        "The owner is nominally in charge of the house. Watch who actually commands everyone’s time and attention."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-alice-mirror",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Алиса в Зазеркалье",
      "Through the Looking-Glass"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://fomenki.ru/performance/alice/",
    "description": [
      [
        "Спектакль Ивана Поповски по книге Льюиса Кэрролла стал первой детской постановкой Мастерской. Премьера прошла в июне 2010 года.",
        "Ivan Popovski’s adaptation of Lewis Carroll was the Workshop’s first production for children. It premiered in June 2010."
      ],
      [
        "В списке создателей есть целый «Союз художников». Выберите один предмет, для которого по ту сторону зеркала начинают действовать другие правила.",
        "The credits list an entire “union of artists”. Pick one object that obeys different rules on the other side of the mirror."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-my-brel",
    "venueId": "msk-fomenko-new",
    "category": "performance",
    "title": [
      "Мой Брель",
      "My Brel"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://fomenki.ru/performance/brel/",
    "description": [
      [
        "Юрий Буторин, Николай Орловский и Юрий Титов поют песни Жака Бреля с оркестром театра. Титов написал сценарий и поставил этот часовой спектакль.",
        "Yury Butorin, Nikolay Orlovsky and Yury Titov sing Jacques Brel with the theatre orchestra. Titov also wrote and directed the hour-long show."
      ],
      [
        "На карте вечера есть два города из названий песен, Брюссель и Амстердам. Какие черты каждого города передают интонации актёров?",
        "Two cities appear in the song titles, Brussels and Amsterdam. Which features of each city come through in the actors’ voices?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://fomenki.ru/timetable/12-2026/"
  },
  {
    "id": "msk-melnikov-reopening",
    "category": "premiere",
    "venueId": "msk-melnikov-house",
    "title": [
      "Открытие Дома Мельникова после реставрации",
      "Melnikov House reopens after restoration"
    ],
    "description": [
      [
        "С 3 декабря в дом вновь пускают с экскурсией. Группа ограничена пятью посетителями.",
        "Guided visits resumed on 3 December. Each group is limited to five visitors."
      ],
      [
        "Причину музей объясняет устройством дома. Подлинные деревянные мембранные перекрытия выдерживают ограниченную нагрузку.",
        "The museum traces the limit to the house itself. Its original timber membrane floors can bear only a limited load."
      ]
    ],
    "url": "https://muar.ru/news/dom-melnikova-vnov-dostupen-dlya-poseshcheniya-/",
    "from": "2026-12-03",
    "to": "2026-12-03",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-melnikov-dimension",
    "category": "exhibition",
    "venueId": "msk-shchusev",
    "title": [
      "Измерение Мельникова",
      "The Melnikov Dimension"
    ],
    "description": [
      [
        "Во флигеле «Руина» фотографы показывают, как меняется один и тот же дом в зависимости от точки съёмки.",
        "In the Ruin wing, photographers show how a single house changes with the vantage point."
      ],
      [
        "Сравните окна на снимках Егора Заики и Михаила Розанова. Где лучше видно толщину стены?",
        "Compare the windows in Egor Zaika’s and Mikhail Rozanov’s photographs. Which view gives a clearer sense of the wall’s thickness?"
      ]
    ],
    "url": "https://muar.ru/exhibitions/izmerenie-melnikova/",
    "from": "2026-12-02",
    "to": "2027-03-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-new-arbat",
    "category": "exhibition",
    "venueId": "msk-shchusev",
    "title": [
      "Новый Арбат в перспективе",
      "Novy Arbat in Perspective"
    ],
    "description": [
      [
        "Планы Москвы 1920-х уже намечали будущую магистраль от Арбатской площади к реке.",
        "Moscow plans from the 1920s already hinted at a thoroughfare from Arbat Square towards the river."
      ],
      [
        "В зале 14 Анфилады проследите, как менялась линия улицы до выхода к Смоленской набережной.",
        "In room 14 of the Enfilade, trace the changing course of the street down to Smolenskaya Embankment."
      ]
    ],
    "url": "https://muar.ru/exhibitions/novyy-arbat-v-perspektive/",
    "from": "2026-12-10",
    "to": "2027-02-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-vitberg",
    "category": "exhibition",
    "venueId": "msk-shchusev",
    "title": [
      "Александр Витберг. Прометей Воробьёвых гор",
      "Alexander Vitberg. Prometheus of the Sparrow Hills"
    ],
    "description": [
      [
        "В Анфиладе собрана история проекта храма Христа Спасителя на Воробьёвых горах.",
        "The Enfilade tells the story of a proposed Cathedral of Christ the Saviour on the Sparrow Hills."
      ],
      [
        "Начните с рельефа местности. Какой вид на храм открывался бы с противоположного берега?",
        "Start with the terrain. What view of the cathedral would someone have had from the opposite riverbank?"
      ]
    ],
    "url": "https://muar.ru/exhibitions/aleksandr-vitberg-prometey-vorobyevykh-gor/",
    "from": "2026-10-29",
    "to": "2027-02-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-melnikov-life",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Константин Мельников. Архитектура моей жизни",
      "Konstantin Melnikov. The Architecture of My Life"
    ],
    "description": [
      [
        "Лекция во флигеле «Руина» связала осуществлённые проекты 1920-х с поздними конкурсными замыслами.",
        "A talk in the Ruin wing paired completed buildings of the 1920s with later competition entries."
      ],
      [
        "После отстранения от профессии в 1938 году Мельников продолжал проектировать. Сколько его идей осталось на бумаге?",
        "Melnikov kept designing after being barred from practice in 1938. How many of his ideas remained on paper?"
      ]
    ],
    "url": "https://muar.ru/lectures/khroniki-doma-melnikova/konstantin-melnikov-arkhitektura-moey-zhizni-14499/",
    "from": "2026-12-09",
    "to": "2026-12-09",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-melnikov-building",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Дом Мельникова. История строительства",
      "Building Melnikov House"
    ],
    "description": [
      [
        "Анна Кистанова рассказывает, как в 1927–1929 годах Мельников построил дом из двух цилиндров.",
        "Anna Kistanova explains how Melnikov built his house from two cylinders in 1927–1929."
      ],
      [
        "Как окна-соты распределяют свет? Лекция проходит в «Руине» на Воздвиженке.",
        "How do the honeycomb windows distribute light? The lecture takes place in the Ruin wing on Vozdvizhenka."
      ]
    ],
    "url": "https://muar.ru/lectures/khroniki-doma-melnikova/dom-melnikova-iz-istorii-stroitelstva/",
    "from": "2026-12-15",
    "to": "2026-12-15",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-melnikov-restoration",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "История реставрации Дома Мельникова",
      "Restoring Melnikov House"
    ],
    "description": [
      [
        "Наталья Мельникова разберёт опыт реставрации дома-мастерской в Кривоарбатском переулке.",
        "Natalia Melnikova will discuss the restoration of the house and studio on Krivoarbatsky Lane."
      ],
      [
        "Какие следы ранних ремонтов стоит сохранить? Встреча назначена на 19 часов в лектории «Руины».",
        "Which traces of early repairs deserve to survive? The talk begins at 7 pm in the Ruin auditorium."
      ]
    ],
    "url": "https://muar.ru/lectures/khroniki-doma-melnikova/istoriya-restavratsii-doma-melnikova/",
    "from": "2026-12-22",
    "to": "2026-12-22",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-vitberg-lodges",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Русские масоны при Екатерине II и Александре I",
      "Russian Freemasons under Catherine II and Alexander I"
    ],
    "description": [
      [
        "Григорий Зубенко проследит, как во второй половине XVIII и начале XIX века распространялось масонство.",
        "Grigory Zubenko will trace the spread of Freemasonry in the late eighteenth and early nineteenth centuries."
      ],
      [
        "География лож простиралась от Лифляндии до Симбирска. Лекция входит в программу выставки Витберга.",
        "The network of lodges reached from Livonia to Simbirsk. The talk accompanies the Vitberg exhibition."
      ]
    ],
    "url": "https://muar.ru/lectures/lektsii-k-vystavke-aleksandr-vitberg-prometey-vorobyevykh-gor/russkie-masony-pri-ekaterine-ii-i-aleksandre-i/",
    "from": "2026-12-19",
    "to": "2026-12-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-vitberg-herzen",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Александр Витберг и Александр Герцен",
      "Alexander Vitberg and Alexander Herzen"
    ],
    "description": [
      [
        "Весной 1835 года Герцен прибыл в ссылку в Вятку. Осенью туда же приехал Витберг.",
        "Herzen arrived in exile in Vyatka in spring 1835. Vitberg followed that autumn."
      ],
      [
        "Светлана Головко из Дома-музея Герцена расскажет о встрече недавнего выпускника и опального архитектора.",
        "Svetlana Golovko of the Herzen House Museum will tell the story of an encounter between a new graduate and a disgraced architect."
      ]
    ],
    "url": "https://muar.ru/lectures/lektsii-k-vystavke-aleksandr-vitberg-prometey-vorobyevykh-gor/aleksandr-vitberg-i-aleksandr-gertsen/",
    "from": "2027-01-19",
    "to": "2027-01-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-bread",
    "category": "exhibition",
    "venueId": "msk-zotov",
    "title": [
      "Хлеб",
      "Bread"
    ],
    "description": [
      [
        "На втором этаже бывшего хлебозавода развернулась история хлеба в России первой половины XX века.",
        "The second floor of a former bakery tells the story of bread in Russia in the first half of the twentieth century."
      ],
      [
        "Некоторые инсталляции можно узнать по запаху. Центр предупреждает посетителей о душистых веществах в залах.",
        "Some installations announce themselves by smell. The centre advises visitors that the galleries contain scented materials."
      ]
    ],
    "url": "https://centrezotov.ru/events/hleb/",
    "from": "2026-09-03",
    "to": "2027-01-17",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-instructions",
    "category": "premiere",
    "venueId": "msk-zotov",
    "title": [
      "Открытие экспозиции «Конструктивизм. Инструкция»",
      "Opening of Constructivism. A Manual"
    ],
    "description": [
      [
        "На третьем этаже «Зотова» открывается постоянная экспозиция о конструктивизме.",
        "Zotov opens a permanent display on constructivism on its third floor."
      ],
      [
        "Среди подлинников из музеев и частных собраний есть научные реконструкции. Найдите в этикетке дату изготовления экспоната.",
        "Research reconstructions sit alongside originals from museums and private collections. Look for the date each object was made on its label."
      ]
    ],
    "url": "https://centrezotov.ru/events/konstruktivizm-instrukcziya/",
    "from": "2026-12-16",
    "to": "2026-12-16",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-cinematica",
    "category": "concert",
    "venueId": "msk-zotov",
    "title": [
      "Рождественский концерт. Cinematica",
      "Christmas Concert. Cinematica"
    ],
    "description": [
      [
        "Камерный оркестр Cinematica исполняет музыку из кино, современные сочинения и переложения классики.",
        "The Cinematica chamber orchestra plays film music, contemporary pieces and arrangements of classical works."
      ],
      [
        "Попробуйте узнать фильм до того, как вступит главная мелодия. Концерт на четвёртом этаже начнётся в 18 часов.",
        "Can you recognise the film before the main theme enters? The concert starts at 6 pm on the fourth floor."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/rozhdestvenskij-konczert-cinematica/",
    "from": "2027-01-06",
    "to": "2027-01-06",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-hodila",
    "category": "concert",
    "venueId": "msk-zotov",
    "title": [
      "hodíla ízba. Акустический концерт к закрытию выставки «Хлеб»",
      "hodíla ízba. An Acoustic Concert for the Closing of Bread"
    ],
    "description": [
      [
        "Четыре участницы ансамбля расскажут, кому в крестьянском доме доставался первый кусок хлеба.",
        "Four members of the ensemble will explain who received the first slice of bread in a farming household."
      ],
      [
        "Песни за общим столом сопровождают рассказ о пути зерна от весеннего сева до выпечки.",
        "Songs sung around a shared table accompany a grain’s journey from spring sowing to baking."
      ]
    ],
    "url": "https://centrezotov.ru/events/hodila-izba-akusticheskij-konczert-k-zakrytiyu-vystavki-hleb/",
    "from": "2027-01-15",
    "to": "2027-01-15",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-letov",
    "category": "exhibition",
    "venueId": "msk-voznesensky",
    "title": [
      "Трава по пояс. Природа и искусство Егора Летова",
      "Waist-High Grass. Nature and the Art of Egor Letov"
    ],
    "description": [
      [
        "На первом этаже Центра Вознесенского собраны коллажи и другие визуальные работы лидера «Гражданской обороны».",
        "The Voznesensky Centre’s ground floor brings together collages and other visual works by the frontman of Grazhdanskaya Oborona."
      ],
      [
        "Какие образы природы знакомы вам по стихам Летова? Попробуйте узнать их на бумаге без подсказки голоса.",
        "Which images of nature do you remember from Letov’s poetry? Try finding them on paper without the cue of his voice."
      ]
    ],
    "url": "https://www.voznesenskycenter.ru/exhibitions/trava-po-poyas-priroda-i-iskusstvo-egora-letova/",
    "from": "2026-09-10",
    "to": "2027-01-10",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-nature-rights",
    "category": "exhibition",
    "venueId": "msk-voznesensky",
    "title": [
      "Комитет охраны авторских прав природы",
      "Committee for the Protection of Nature’s Copyright"
    ],
    "description": [
      [
        "Этажом ниже выставки Летова звучит история радиопередач и книг о бионике.",
        "One floor below the Letov show is the story of a series of radio broadcasts and books about bionics."
      ],
      [
        "Кашалот, Гепард и Мартышка защищают «патенты» природы. Что именно изобретатели позаимствовали у животных?",
        "Sperm Whale, Cheetah and Monkey defend nature’s “patents”. What did inventors borrow from animals?"
      ]
    ],
    "url": "https://www.voznesenskycenter.ru/exhibitions/komitet-ohrany-avtorskih-prav-prirody/",
    "from": "2026-09-10",
    "to": "2027-01-10",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-poetry-tape",
    "category": "lecture",
    "venueId": "msk-voznesensky",
    "title": [
      "Книжный клуб «Поэзия вне себя». Поэзия становится плёнкой",
      "Poetry Outside Itself. Poetry Becomes Tape"
    ],
    "description": [
      [
        "На восьмой встрече книжного клуба читают Егора Летова и Бернара Хайдсика.",
        "The eighth book club meeting pairs Egor Letov with Bernard Heidsieck."
      ],
      [
        "Что теряется в расшифровке стихотворения, если запись сама стала частью произведения? Начало в 14 часов.",
        "What slips away in transcription when the recording itself is part of a poem? The meeting starts at 2 pm."
      ]
    ],
    "url": "https://www.voznesenskycenter.ru/events/knizhnyj-klub-poeziya-vne-sebya/",
    "from": "2026-12-19",
    "to": "2026-12-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-poetry-thinking",
    "category": "lecture",
    "venueId": "msk-voznesensky",
    "title": [
      "Поэзия как способ мышления. От Парменида до нейросетей",
      "Poetry as a Way of Thinking. From Parmenides to Neural Networks"
    ],
    "description": [
      [
        "Ольга Меделян предлагает проследить, как поэтическая мысль рождается в момент письма.",
        "Olga Medelyan asks how a poetic thought comes into being in the act of writing."
      ],
      [
        "Может ли случайное созвучие изменить ход рассуждения? Встреча на Большой Ордынке начинается в 19 часов.",
        "Can an accidental echo of sounds change the course of an argument? The talk on Bolshaya Ordynka starts at 7 pm."
      ]
    ],
    "url": "https://www.voznesenskycenter.ru/events/poeziya-kak-sposob-myshleniya-ot-parmenida-do-nejrosetej/",
    "from": "2026-12-17",
    "to": "2026-12-17",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-sperling",
    "category": "exhibition",
    "venueId": "msk-scriabin",
    "title": [
      "Н. Ш. Работы Н. В. Шперлинга из частного собрания",
      "N. S. Works by Nikolai Sperling from a Private Collection"
    ],
    "description": [
      [
        "Николая Шперлинга со Скрябиным связывала дружба. Выставка открылась к 145-летию художника.",
        "Nikolai Sperling was a close friend of Scriabin. The exhibition marks 145 years since the artist’s birth."
      ],
      [
        "За биографической частью следуют подлинники из частного собрания. Выставка входит в билет на мемориальную экспозицию.",
        "Original works from a private collection follow the biographical section. Admission is included with the memorial display."
      ]
    ],
    "url": "https://scriabinmuseum.ru/poster/9830/",
    "from": "2026-09-09",
    "to": "2027-05-31",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-winter-light",
    "category": "exhibition",
    "venueId": "msk-scriabin",
    "title": [
      "Осколки света зимы",
      "Fragments of Winter Light"
    ],
    "description": [
      [
        "В Музыкальной гостиной живопись и графика соседствуют с витражами Анатолия Бадрака в технике Тиффани.",
        "In the Music Room, paintings and drawings share space with Anatoly Badrak’s Tiffany-style stained glass."
      ],
      [
        "Сравните, как передают короткий зимний день краски на бумаге и свет, проходящий сквозь стекло.",
        "Compare the short winter day as conveyed by pigment on paper and by light passing through glass."
      ]
    ],
    "url": "https://scriabinmuseum.ru/poster/10211/",
    "from": "2026-12-02",
    "to": "2026-12-16",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-bulgakov-moscow",
    "category": "exhibition",
    "venueId": "msk-bulgakov-arbat",
    "title": [
      "Москва Михаила Булгакова",
      "Mikhail Bulgakov’s Moscow"
    ],
    "description": [
      [
        "Целый год художники-пленэристы работали в доме № 10 на Большой Садовой. Этюды выставлены в Центре Булгакова на Арбате.",
        "Plein-air artists spent a year working at 10 Bolshaya Sadovaya. Their studies are on view at the Bulgakov Centre on the Arbat."
      ],
      [
        "Во дворе, на лестнице и в комнатах квартиры № 50 ищите приметы первого московского адреса писателя.",
        "Look for traces of the writer’s first Moscow home in the courtyard, staircase and rooms of flat 50."
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/vystavka-moskva-mihaila-bulgakova",
    "from": "2026-11-10",
    "to": "2027-01-31",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-bulgakov-dmitriev",
    "category": "exhibition",
    "venueId": "msk-bulgakov-pirogovskaya",
    "title": [
      "Всю жизнь мечтал. Михаил Булгаков и Владимир Дмитриев",
      "A Lifelong Dream. Mikhail Bulgakov and Vladimir Dmitriev"
    ],
    "description": [
      [
        "В 1930-х театральный художник Дмитриев бывал у Булгаковых и обсуждал с писателем новые произведения.",
        "In the 1930s the stage designer Dmitriev visited the Bulgakovs to discuss the writer’s new works."
      ],
      [
        "Сопоставьте письма с эскизами декораций и костюмов. Что из разговора двух друзей удалось перенести на сцену?",
        "Compare the letters with the set and costume designs. Which ideas from the friends’ conversations made it onto the stage?"
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/vsyu-zhizn-mechtal-mihail-bulgakov-i-vladimir-dmitriev",
    "from": "2026-10-30",
    "to": "2027-04-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-ges2-after-genre",
    "category": "exhibition",
    "venueId": "msk-ges-2",
    "title": [
      "Натюрморт. Портрет. Пейзаж. После жанра",
      "Still Life. Portrait. Landscape. After Genre"
    ],
    "description": [
      [
        "На выставке в «ГЭС-2» три жанра живописи сопоставлены с рекламой, селфи и видеоиграми.",
        "GES-2 sets three genres of painting alongside advertising, selfies and video games."
      ],
      [
        "На странице 39 путеводителя найдите «Мост Ватерлоо» Клода Моне. Туман на этом холсте 1903 года скрывает промышленный Лондон.",
        "Look up Claude Monet’s Waterloo Bridge on page 39 of the guide. Fog veils industrial London in this 1903 canvas."
      ]
    ],
    "url": "https://ges-2.org/projects/still-life-portrait-landscape-after-genre",
    "from": "2026-10-15",
    "to": "2027-04-25",
    "checked": "2026-12-15",
    "workIds": [
      "ru-monet-waterloo-fog",
      "ru-malevich-artist-1933"
    ]
  },
  {
    "id": "msk-ges2-tram",
    "category": "exhibition",
    "venueId": "msk-ges-2",
    "title": [
      "Вагон идёт в парк",
      "Tram to Park"
    ],
    "description": [
      [
        "Егор Ефремов и Мария Плаксина начинают рассказ о городском транспорте с вагона конки.",
        "Egor Efremov and Maria Plaksina begin their history of urban transport aboard a horse-drawn tram."
      ],
      [
        "За залом механических звуковых инсталляций маршрут приводит в Рощу. Там ждёт скульптура «Лошадь белая».",
        "Beyond a gallery of mechanical sound installations, the route leads into the Grove. The sculpture White Horse awaits there."
      ]
    ],
    "url": "https://ges-2.org/projects/tram-to-park",
    "from": "2026-10-29",
    "to": "2027-02-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-ges2-braille",
    "category": "workshop",
    "venueId": "msk-ges-2",
    "title": [
      "С любовью, Брайль",
      "With Love, Braille"
    ],
    "description": [
      [
        "Незрячие, слабовидящие и зрячие читатели вместе осваивают шрифт Брайля и обсуждают книги.",
        "Blind, partially sighted and sighted readers learn Braille and discuss books together."
      ],
      [
        "Одна и та же группа встречается по субботам шесть раз. Заранее знать шрифт не требуется.",
        "The same group meets on six Saturdays. No prior knowledge of Braille is required."
      ]
    ],
    "url": "https://ges-2.org/with-love-braille",
    "from": "2026-12-12",
    "to": "2027-01-30",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-ges2-tree",
    "category": "exhibition",
    "venueId": "msk-ges-2",
    "title": [
      "Ёлка на Площади Сводов",
      "A New Year Tree on the Vaults Square"
    ],
    "description": [
      [
        "Флажки для праздничного дерева под руководством художника Жени Коро сделали сотрудники Дома культуры.",
        "The House of Culture’s staff made flags for the holiday tree with guidance from artist Zhenya Koro."
      ],
      [
        "Рассмотрите аппликации. За каждой стоит кто-то из тех, кто готовит выставки, пишет тексты или настраивает технику.",
        "Look closely at the appliqués. Behind each is someone who prepares exhibitions, edits texts or sets up equipment."
      ]
    ],
    "url": "https://ges-2.org/new-year-s-tree-2026-2027",
    "from": "2026-12-10",
    "to": "2027-02-12",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-ges2-collecting",
    "category": "lecture",
    "venueId": "msk-ges-2",
    "title": [
      "Части целого. Беседы о коллекционировании",
      "Parts of a Whole. Conversations on Collecting"
    ],
    "description": [
      [
        "Поводом для встреч в библиотеке стали почтовые марки с изображением «ГЭС-2». Как меняется их ценность в коллекции?",
        "Postage stamps depicting GES-2 prompted these meetings in the library. How does their value change in a collection?"
      ],
      [
        "Первая дискуссия сближает марки и теги граффити. В финале цикла участники создадут открытку в технике мейл-арта.",
        "The opening discussion pairs stamps with graffiti tags. The series ends with participants making a mail art postcard."
      ]
    ],
    "url": "https://ges-2.org/parts-of-a-whole-conversations-on-collecting",
    "from": "2026-12-04",
    "to": "2026-12-18",
    "checked": "2026-12-15",
    "workIds": [],
    "sessionDates": [
      "2026-12-04",
      "2026-12-11",
      "2026-12-18"
    ]
  },
  {
    "id": "msk-ges2-lost",
    "category": "performance",
    "venueId": "msk-ges-2",
    "title": [
      "А. А. Г. А. В. О. О. Ю. П. С. Е. А.",
      "A. A. G. A. V. O. O. Y. P. S. E. A."
    ],
    "description": [
      [
        "Сотрудники «ГЭС-2» рассказали двенадцать историй о потерянных вещах. Из этих воспоминаний сложился маршрут аудиоспектакля.",
        "Staff at GES-2 shared twelve stories of lost objects. Their recollections shape the route of an audio performance."
      ],
      [
        "Художники Ангелина Мигранова и Родион Сабиров из Казани придумали прогулку во время резиденции в Доме культуры.",
        "Kazan artists Angelina Migranova and Rodion Sabirov devised the walk during a residency at the House of Culture."
      ]
    ],
    "url": "https://ges-2.org/a-a-g-a-v-o-o-y-p-s-e-a",
    "from": "2026-11-20",
    "to": "2026-12-29",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-ges2-masquerade",
    "category": "workshop",
    "venueId": "msk-ges-2",
    "title": [
      "Мягкий маскарад",
      "Gentle Masquerade"
    ],
    "description": [
      [
        "В Ателье участники шьют маску персонажа из собственного сна.",
        "In the Atelier, participants sew a mask of a character from a dream of their own."
      ],
      [
        "12 декабря ждут взрослых и подростков от 14 лет. Встреча 26 декабря предназначена детям 9–13 лет.",
        "The 12 December session is for adults and teenagers aged 14 and over. The 26 December session is for ages 9–13."
      ]
    ],
    "url": "https://ges-2.org/gentle-masquerade",
    "from": "2026-12-12",
    "to": "2026-12-26",
    "checked": "2026-12-15",
    "workIds": [],
    "sessionDates": [
      "2026-12-12",
      "2026-12-26"
    ]
  },
  {
    "id": "msk-ges2-cleaning",
    "category": "workshop",
    "venueId": "msk-ges-2",
    "title": [
      "Генеральная уборка",
      "General Cleaning"
    ],
    "description": [
      [
        "На выставке «Вещи, идолы, бананы» школьники пытаются понять, для чего нужны незнакомые предметы.",
        "At Things, Idols, Bananas, schoolchildren try to work out what unfamiliar objects are for."
      ],
      [
        "Занятие рассчитано на возраст от 7 до 17 лет. Для глухих и слабослышащих школьников предусмотрена запись через службу доступности.",
        "The session is for ages 7–17. Deaf and hard-of-hearing pupils can arrange a visit through the access team."
      ]
    ],
    "url": "https://ges-2.org/general-cleaning",
    "from": "2026-12-07",
    "to": "2027-04-04",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-ges2-attention",
    "category": "workshop",
    "venueId": "msk-ges-2",
    "title": [
      "Круг внимания",
      "Circle of Attention"
    ],
    "description": [
      [
        "В Малых сводах проходит театральная лаборатория для глухих и слабослышащих ребят 8–16 лет.",
        "The Small Vaults host a theatre workshop for deaf and hard-of-hearing children aged 8–16."
      ],
      [
        "Занятия по субботам ведут на русском жестовом языке. Им нужно владеть, а опыт выступлений не требуется.",
        "Saturday sessions are in Russian Sign Language. Participants need to know the language but need no stage experience."
      ]
    ],
    "url": "https://ges-2.org/circle-of-attention",
    "from": "2026-12-05",
    "to": "2027-04-17",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-ges2-seventh",
    "category": "workshop",
    "venueId": "msk-ges-2",
    "title": [
      "Седьмая позиция. Двигательная лаборатория для учителей",
      "Seventh Position. A Movement Laboratory for Teachers"
    ],
    "description": [
      [
        "Сколько длится пауза, способная вернуть внимание класса? Учителя исследуют привычные движения и интонации на практике.",
        "How long a pause does it take to regain a class’s attention? Teachers explore familiar gestures and inflections through movement."
      ],
      [
        "На первую часть лаборатории открыта отдельная регистрация. По её итогам организаторы формируют постоянную группу.",
        "The first part has its own registration process. The organisers select a continuing group from its participants."
      ]
    ],
    "url": "https://ges-2.org/seventh-position-a-movement-laboratory-for-teachers",
    "from": "2026-11-20",
    "to": "2027-01-29",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-garage-forms",
    "category": "workshop",
    "venueId": "msk-garage",
    "title": [
      "Арт-эксперимент. Форма и формочки",
      "Art Experiment. Forms and Moulds"
    ],
    "description": [
      [
        "Главная форма в семейной программе «Гаража» — само здание, модернистский павильон «Времена года» 1968 года.",
        "The largest form in this family programme is Garage itself, the modernist Vremena Goda pavilion built in 1968."
      ],
      [
        "Внутри разместились три станции бюро.dpt. На каждой можно испытать одну из идей модернизма своими руками.",
        "Three stations designed by buro.dpt fit inside it. Each lets visitors test a modernist idea with their own hands."
      ]
    ],
    "url": "https://garagemca.org/event/art-experiment-forms",
    "from": "2026-12-19",
    "to": "2027-01-10",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-garage-paper",
    "category": "workshop",
    "venueId": "msk-garage",
    "title": [
      "Бумажный «Гараж»",
      "Paper Garage"
    ],
    "description": [
      [
        "Дети от шести лет снимают короткий мультфильм о переездах музея и истории павильона «Времена года».",
        "Children aged six and up make a short film about the museum’s changing homes and the Vremena Goda pavilion."
      ],
      [
        "Владимир Аверин знакомит участников с перекладной анимацией. Как далеко нужно сдвинуть бумажную фигурку между кадрами?",
        "Vladimir Averin introduces cut-out animation. How far should a paper figure move between frames?"
      ]
    ],
    "url": "https://garagemca.org/event/paper-animation-workshop-paper-garage",
    "from": "2026-05-23",
    "to": "2026-12-25",
    "checked": "2026-12-15",
    "workIds": [],
    "bySchedule": true
  },
  {
    "id": "msk-garage-jam",
    "category": "workshop",
    "venueId": "msk-garage",
    "title": [
      "Комикс-джем. Марафон коллективных комикс-зинов",
      "Comics Jam. Making Collective Comics Zines"
    ],
    "description": [
      [
        "Как продолжить рисунок, если не знаешь замысла соседа? «Гараж» связывает комикс-джем с игрой сюрреалистов «Изысканный труп».",
        "How do you continue a drawing without knowing your neighbour’s plan? Garage traces the comics jam to the Surrealist game Exquisite Corpse."
      ],
      [
        "Лаборатория для взрослых собирается закрытой группой трижды. В расписании 17 и 24 января и 7 февраля.",
        "This closed workshop for adults meets on three dates, 17 and 24 January and 7 February."
      ]
    ],
    "url": "https://garagemca.org/event/comics-jam-a-three-day-marathon-of-collaborative-comic-zine-creation",
    "from": "2027-01-17",
    "to": "2027-02-07",
    "checked": "2026-12-15",
    "workIds": [],
    "sessionDates": [
      "2027-01-17",
      "2027-01-24",
      "2027-02-07"
    ]
  },
  {
    "id": "msk-garage-rowe",
    "category": "lecture",
    "venueId": "msk-garage",
    "title": [
      "«Огонь, вода и… медные трубы» и лекция Максима Семёнова",
      "Fire, Water and Brass Pipes with a Talk by Maxim Semyonov"
    ],
    "description": [
      [
        "Перед показом киновед Максим Семёнов расскажет о месте сказки Александра Роу в комедии своего времени.",
        "Film historian Maxim Semyonov introduces Alexander Rowe’s fairy tale through the comic traditions of its time."
      ],
      [
        "Заметите ли вы, что Кощея и Бабу-ягу играет один актёр? Обе роли достались Георгию Милляру.",
        "Can you tell that Koschei and Baba Yaga share an actor? Georgy Millyar plays both parts."
      ]
    ],
    "url": "https://garagemca.org/event/special-screening-through-fire-water-and-brass-pipes",
    "from": "2026-12-20",
    "to": "2026-12-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-gospel",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "О хэппи дэй! Предновогодний госпел-хор с Hot Horist",
      "Oh Happy Day! A Holiday Gospel Choir with Hot Horist"
    ],
    "description": [
      [
        "На два часа лекторий «Зотова» превращается в репетиционный зал. Хормейстеры разучат с гостями несколько госпел-композиций.",
        "For two hours the Zotov auditorium becomes a rehearsal room. Choir leaders will teach guests several gospel songs."
      ],
      [
        "Участники разделятся на партии и споют вместе. Уметь читать ноты не обязательно.",
        "Participants learn separate parts before singing together. Reading music is optional."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/o-heppi-dej-prednovogodnij-gospel-hor/",
    "from": "2026-12-26",
    "to": "2026-12-26",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-peredelkino-bookplate",
    "category": "workshop",
    "venueId": "msk-peredelkino",
    "title": [
      "Переделкино. Мастерская экслибриса",
      "Peredelkino. Bookplate Workshop"
    ],
    "description": [
      [
        "Как уместить историю владельца книги в квадрате пять на пять сантиметров? В студии «Станок» придумывают личный книжный знак.",
        "How do you fit the story of a book’s owner into a five-centimetre square? Visitors design a personal bookplate at the Stanok studio."
      ],
      [
        "Знак вырезают на линолеуме и приклеивают к деревянной ручке. Первый оттиск можно поставить на форзаце.",
        "The design is cut in linoleum and attached to a wooden handle. Make a first impression on a book’s endpaper."
      ]
    ],
    "url": "https://pro-peredelkino.org/events/masterskaya-ekslibrisa",
    "from": "2026-12-19",
    "to": "2026-12-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-dog-heart",
    "category": "performance",
    "venueId": "msk-bulgakov-house",
    "title": [
      "Собачье сердце",
      "Heart of a Dog"
    ],
    "description": [
      [
        "Владимир Стеклов и Сергей Алдонин играют главные роли в постановке Алдонина по повести Михаила Булгакова 1925 года.",
        "Vladimir Steklov and Sergey Aldonin lead the cast of Aldonin’s production based on Mikhail Bulgakov’s 1925 novella."
      ],
      [
        "Какая реплика впервые заставляет усомниться в успехе эксперимента? К началу в 19 часов ищите первый подъезд за аркой.",
        "Which line first casts doubt on the experiment’s success? For the 7 pm start, look for entrance 1 past the arch."
      ]
    ],
    "url": "https://dombulgakova.ru/events/sobachie-serdce-21-06-26-347-627/",
    "from": "2026-12-16",
    "to": "2026-12-16",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-dead-souls",
    "category": "performance",
    "venueId": "msk-bulgakov-house",
    "title": [
      "Похождения Чичикова, или Мёртвые души",
      "Chichikov’s Adventures, or Dead Souls"
    ],
    "description": [
      [
        "Пётр Жихарев поставил «Мёртвые души» по инсценировке, которую Михаил Булгаков написал для МХАТа.",
        "Pyotr Zhikharev stages Dead Souls using Mikhail Bulgakov’s adaptation for the Moscow Art Theatre."
      ],
      [
        "Проследите, как голос гоголевского рассказчика распределён между героями. Спектакль идёт 80 минут.",
        "Listen for the way Gogol’s narrator is shared among the characters. The performance runs for 80 minutes."
      ]
    ],
    "url": "https://dombulgakova.ru/events/karamazovy-21-03-25-952-711-573-441-254-328-288/",
    "from": "2026-12-17",
    "to": "2026-12-17",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-fatal-eggs",
    "category": "exhibition",
    "venueId": "msk-bulgakov-flat",
    "title": [
      "Роковые яйца",
      "The Fatal Eggs"
    ],
    "description": [
      [
        "В октябре 1924 года Михаил Булгаков написал «Роковые яйца» в доме на Большой Садовой. Здесь же прошла камерная выставка о повести.",
        "Bulgakov wrote The Fatal Eggs in October 1924 at the house on Bolshaya Sadovaya. The same building hosted a small show about the novella."
      ],
      [
        "После публикации в 1925 году критики спорили о жанре. Где заканчивается фантастика и начинается фельетон?",
        "Critics disputed its genre after publication in 1925. Where does science fiction end and satire begin?"
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/rokovye-yaytsa",
    "from": "2026-10-20",
    "to": "2026-11-29",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-bulgakov-volk",
    "category": "exhibition",
    "venueId": "msk-bulgakov-flat",
    "title": [
      "Михаил Булгаков и Владимир Волк",
      "Mikhail Bulgakov and Vladimir Volk"
    ],
    "description": [
      [
        "В 1960–1970-х Владимир Волк работал над серией картин о Булгакове и героях «Мастера и Маргариты».",
        "In the 1960s and 1970s Vladimir Volk painted a series inspired by Bulgakov and the characters of The Master and Margarita."
      ],
      [
        "В квартире № 50 собрали также графику и скульптуру художника. Как меняется литературный портрет при переходе в объём?",
        "Flat 50 also brought together the artist’s works on paper and sculptures. What happens when a literary portrait gains a third dimension?"
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/v-nehoroshej-kvartire-otkryta-vystavka-mihail-bulgakov-i-vladimir-volk-dialog-o-zakatnom-romane",
    "from": "2026-03-03",
    "to": "2026-09-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-margot-childhood",
    "category": "exhibition",
    "venueId": "msk-bulgakov-flat",
    "title": [
      "Детство Марго",
      "Margot’s Childhood"
    ],
    "description": [
      [
        "Пять московских художниц представили собственные версии детства булгаковской Маргариты.",
        "Five Moscow artists imagined the childhood of Bulgakov’s Margarita."
      ],
      [
        "Музей и галерея murmure.space объединили в квартире инсталляцию, графику и видео. Какие детали подсказал сам роман?",
        "The museum and murmure.space gallery brought installation, drawing and video into the flat. Which details came from the novel itself?"
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/detstvo-margo-v-nehoroshej-kvartire-posvyatyat-vystavku-glavnoj-geroine-romana-master-i-margarita",
    "from": "2025-11-18",
    "to": "2026-01-25",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-fantastic-bulgakov",
    "category": "exhibition",
    "venueId": "msk-bulgakov-flat",
    "title": [
      "Фантастический Булгаков",
      "Fantastic Bulgakov"
    ],
    "description": [
      [
        "К столетию публикации «Роковых яиц» музей проследил путь «луча смерти» из прессы в советскую фантастику.",
        "A century after The Fatal Eggs appeared, the museum traced the “death ray” from newspapers into Soviet science fiction."
      ],
      [
        "Российская государственная библиотека предоставила статью с кадрами из фильма изобретателя Гарри Мэтьюза.",
        "The Russian State Library lent an article illustrated with stills from a film by inventor Harry Matthews."
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/vystavka-fantasticheskij-bulgakov-k-100-letiyu-publikatsii-povesti-rokovye-yajtsa",
    "from": "2025-05-29",
    "to": "2026-01-25",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-bulgakov-twenties",
    "category": "exhibition",
    "venueId": "msk-bulgakov-flat",
    "title": [
      "Явление героя. Михаил Булгаков в Москве 1920-х",
      "Enter the Hero. Mikhail Bulgakov in 1920s Moscow"
    ],
    "description": [
      [
        "В 1921 году в коммунальную квартиру № 50 въехал бывший врач, решивший стать писателем.",
        "In 1921 a former doctor determined to become a writer moved into communal flat 50."
      ],
      [
        "Обложки журналов и газет прослеживали первые литературные шаги Булгакова в столице. Рядом можно было увидеть издания его современников.",
        "Magazine and newspaper covers traced Bulgakov’s literary beginnings in the capital alongside publications by his contemporaries."
      ]
    ],
    "url": "https://bulgakovmuseum.ru/exhibitions/vystavka-yavlenie-geroya-mihail-bulgakov-v-moskve-1920-h",
    "from": "2025-05-15",
    "to": "2026-01-25",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-catiere",
    "category": "exhibition",
    "venueId": "msk-mamm",
    "title": [
      "Александра Катьер. За стеклом",
      "Alexandra Catiere. Behind Glass"
    ],
    "description": [
      [
        "Запотевшее окно автобуса отделяет фотографа от пассажира. Катьер вспомнила, как сама ездила этим маршрутом в школу.",
        "A misted bus window separates the photographer from the passenger. Catiere recalled taking the same route to school."
      ],
      [
        "Посмотрите, где резкость переходит с лица на стекло. Фотограф печатает снимки вручную.",
        "Notice where the focus shifts from a face to the glass. The photographer makes her prints by hand."
      ]
    ],
    "url": "https://mamm.art/exhibitions/2026/catiere/",
    "from": "2026-09-23",
    "to": "2027-02-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-lily-brik",
    "category": "exhibition",
    "venueId": "msk-mamm",
    "title": [
      "Лиля Брик. Икона стиля и муза авангарда",
      "Lilya Brik. Style Icon and Muse of the Avant-Garde"
    ],
    "description": [
      [
        "От фотографий 1910-х до кинокадров и плакатов экспозиция собирает образы Лили Брик разных десятилетий.",
        "From photographs of the 1910s to film stills and posters, the exhibition follows images of Lilya Brik across decades."
      ],
      [
        "Сравните портреты Брик у Александра Родченко с его фотоколлажами к поэме Маяковского «Про это».",
        "Compare Alexander Rodchenko’s portraits of Brik with his photocollages for Mayakovsky’s poem About This."
      ]
    ],
    "url": "https://mamm.art/exhibitions/2026/brik/",
    "from": "2026-09-23",
    "to": "2027-02-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-automobile",
    "category": "exhibition",
    "venueId": "msk-mamm",
    "title": [
      "Даёшь автомобиль! Из истории советской автомобилизации 1920–1930-х годов",
      "Bring on the Car! Soviet Motoring in the 1920s and 1930s"
    ],
    "description": [
      [
        "Фотографии из собрания МАММ показывают и машины, и тех, кому они дали работу, от таксистов до регулировщиков.",
        "Photographs from MAMM show cars and the people whose jobs came with them, from cab drivers to traffic officers."
      ],
      [
        "Вглядитесь в маршрут автопробега 1933 года. Макс Прехнер снимал дорогу из Москвы в Каракумы и обратно.",
        "Follow the 1933 motor rally. Max Prekhner photographed the road from Moscow to the Karakum Desert and back."
      ]
    ],
    "url": "https://mamm.art/exhibitions/2026/auto/",
    "from": "2026-09-23",
    "to": "2027-02-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-stag-beetles",
    "category": "exhibition",
    "venueId": "msk-mamm",
    "title": [
      "Рогачи и усачи. Посвящение Владиславу Старевичу",
      "Stag and Longhorn Beetles. A Tribute to Ladislas Starevich"
    ],
    "description": [
      [
        "В фильме Старевича «Прекрасная Люканида» 1912 года насекомые разыгрывают человеческую драму.",
        "In Starevich’s 1912 film The Beautiful Leukanida, insects act out a human drama."
      ],
      [
        "Как передать характер жука на неподвижном листе? В выставку вошли оригиналы рисунков к книжным изданиям.",
        "How do you convey a beetle’s character on a still page? The exhibition includes original drawings for books."
      ]
    ],
    "url": "https://mamm.art/exhibitions/2026/rogachi/",
    "from": "2026-12-17",
    "to": "2027-04-21",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-shekhovtsov",
    "category": "exhibition",
    "venueId": "msk-mamm",
    "title": [
      "Сергей Шеховцов. Девяносто процентов воздуха",
      "Sergey Shekhovtsov. Ninety Per Cent Air"
    ],
    "description": [
      [
        "Выставка охватывает четверть века работы Шеховцова, от первых поролоновых объектов до новых произведений для МАММ.",
        "The exhibition spans a quarter-century of Shekhovtsov’s practice, from his first foam objects to new works made for MAMM."
      ],
      [
        "Попробуйте угадать вес скульптуры по силуэту. Что меняется, когда вы читаете на этикетке название материала?",
        "Try guessing the weight of a sculpture from its silhouette. What changes when the label reveals the material?"
      ]
    ],
    "url": "https://mamm.art/exhibitions/2026/shekhovtsov/",
    "from": "2026-12-17",
    "to": "2027-04-21",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-mortaev",
    "category": "exhibition",
    "venueId": "msk-pop-off-art-winzavod",
    "title": [
      "Александр Мортаев. Дом у реки",
      "Alexander Mortaev. House by the River"
    ],
    "description": [
      [
        "Для первой персональной выставки в pop/off/art Мортаев выбрал фрагменты города и его окраин.",
        "For his first solo exhibition at pop/off/art, Mortaev chose fragments of the city and its outskirts."
      ],
      [
        "Издали рисунки напоминают фотографии. Вблизи видны многочисленные слои цветного карандаша.",
        "From a distance the drawings resemble photographs. Up close, layers of coloured pencil come into view."
      ]
    ],
    "url": "https://www.popoffart.com/exhibitions/2026/dom-u-reki",
    "from": "2026-10-21",
    "to": "2026-12-02",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-potapov",
    "category": "exhibition",
    "venueId": "msk-pop-off-art-winzavod",
    "title": [
      "Владимир Потапов. Что не сбудется, то нам приснится",
      "Vladimir Potapov. What Won’t Come True Will Come to Us in Dreams"
    ],
    "description": [
      [
        "В работах Потапова дворцовые люстры нависали над городскими кварталами, а памятники оказывались в квартирах.",
        "In Potapov’s works, palace chandeliers loomed over city blocks and monuments appeared in flats."
      ],
      [
        "Для четвёртой персональной выставки на Винзаводе художник подготовил новые работы в технике плавления.",
        "The artist made new works using his melting technique for his fourth solo show at Winzavod."
      ]
    ],
    "url": "https://www.popoffart.com/exhibitions/2026/chto-ne-sbudetsya,-to-nam-prisnitsya",
    "from": "2026-09-02",
    "to": "2026-10-14",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-rooms",
    "category": "exhibition",
    "venueId": "msk-pop-off-art-winzavod",
    "title": [
      "Комнаты",
      "Rooms"
    ],
    "description": [
      [
        "Восемнадцать художников pop/off/art обратились к пространству собственного дома.",
        "Eighteen pop/off/art artists turned to the spaces of their own homes."
      ],
      [
        "Окно или дверь задают картине вторую раму. Где в такой композиции оказывается зритель?",
        "A window or door gives the picture a second frame. Where does that leave the viewer?"
      ]
    ],
    "url": "https://www.popoffart.com/exhibitions/2026/komnatyi",
    "from": "2026-07-08",
    "to": "2026-08-16",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-petrov",
    "category": "exhibition",
    "venueId": "msk-pop-off-art-winzavod",
    "title": [
      "Аркадий Петров. Ода к радости",
      "Arkady Petrov. Ode to Joy"
    ],
    "description": [
      [
        "На восьмой персональной выставке Петрова в галерее впервые показали свыше тридцати картин 2020–2026 годов.",
        "Petrov’s eighth solo exhibition at the gallery presented over thirty paintings from 2020–2026 for the first time."
      ],
      [
        "Куратор Сергей Попов ранее работал над выставкой художника в Русском музее. В новых полотнах галерея отмечает поворот к экспрессионизму.",
        "Curator Sergey Popov had worked on Petrov’s Russian Museum show. The gallery identifies a turn towards Expressionism in the new paintings."
      ]
    ],
    "url": "https://www.popoffart.com/exhibitions/2026/j",
    "from": "2026-05-26",
    "to": "2026-07-02",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-dolyanovsky",
    "category": "exhibition",
    "venueId": "msk-ovcharenko-winzavod",
    "title": [
      "Михаил Доляновский. Релапс",
      "Mikhail Dolyanovsky. Relapse"
    ],
    "description": [
      [
        "На третьей персональной выставке Доляновского в галерее балкон стал продолжением комнаты и частью улицы.",
        "In Dolyanovsky’s third solo show at the gallery, a balcony extended the room into the street."
      ],
      [
        "Решётки пересекают живопись. По какую сторону прутьев находится фигура и где заканчивается холст?",
        "Railings cross the painted surface. Which side of the bars is the figure on, and where does the canvas end?"
      ]
    ],
    "url": "https://ovcharenko.art/ru/exhibitions/271-mikhail-dolyanovsky-relapse/overview/",
    "from": "2026-09-02",
    "to": "2026-11-29",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-razumov",
    "category": "exhibition",
    "venueId": "msk-ovcharenko-winzavod",
    "title": [
      "Иван Разумов. Музейная выставка",
      "Ivan Razumov. Museum Exhibition"
    ],
    "description": [
      [
        "Разумов заново написал знакомые по репродукциям картины, обращаясь к технике масляной живописи конца прекрасной эпохи.",
        "Razumov repainted familiar subjects from reproductions using oil painting techniques from the end of the Belle Époque."
      ],
      [
        "Всмотритесь в границу двух цветовых пятен. Как художник добивается равновесия, последовательно накладывая слои краски?",
        "Look at the boundary between two areas of colour. How does the artist find balance as he builds up layers of paint?"
      ]
    ],
    "url": "https://ovcharenko.art/ru/exhibitions/269-ivan-razumov-museum-exhibition/overview/",
    "from": "2026-05-27",
    "to": "2026-07-05",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-krasil-makar",
    "category": "exhibition",
    "venueId": "msk-ovcharenko-winzavod",
    "title": [
      "Красил Макар. Издалека долго",
      "Krasil Makar. From Afar Long"
    ],
    "description": [
      [
        "Красил Макар — псевдоним художника, начавшего карьеру в 2017 году. В собственной легенде он родился ещё в 1889-м.",
        "Krasil Makar is the persona of an artist who began his career in 2017. In his own legend he was born back in 1889."
      ],
      [
        "Галерея предлагает читать эту биографию как часть проекта. Мнимый ровесник авангарда свободно обращается с его языком.",
        "The gallery treats this biography as part of the project. A fictional contemporary of the avant-garde borrows its language freely."
      ]
    ],
    "url": "https://ovcharenko.art/ru/exhibitions/273-krasil-makar-from-afar-long/overview/",
    "from": "2026-04-15",
    "to": "2026-05-24",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-kallima",
    "category": "exhibition",
    "venueId": "msk-ovcharenko-winzavod",
    "title": [
      "Алексей Каллима. Сажа и глина",
      "Alexey Kallima. Soot and Clay"
    ],
    "description": [
      [
        "Каллима убрал из морского пейзажа берег и горизонт. Всё поле картины заняла вода.",
        "Kallima removed the shore and horizon from his seascapes. Water filled the entire picture."
      ],
      [
        "Как определить масштаб волны без привычных ориентиров? Сам художник сопоставляет поверхность моря с поверхностью холста.",
        "How can you judge the scale of a wave without landmarks? The artist compares the surface of the sea to that of the canvas."
      ]
    ],
    "url": "https://ovcharenko.art/ru/exhibitions/268-alexey-kallima-soot-and-clay/overview/",
    "from": "2026-03-04",
    "to": "2026-04-12",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-koshelev",
    "category": "exhibition",
    "venueId": "msk-ovcharenko-winzavod",
    "title": [
      "Егор Кошелев. Красные и чёрные",
      "Egor Koshelev. The Red and the Black"
    ],
    "description": [
      [
        "Кошелев соединил в Москве два цикла монохромной живописи, созданные для разных городов.",
        "Koshelev brought together in Moscow two series of monochrome paintings made for different cities."
      ],
      [
        "Красный цвет указывает на Иваново, чёрный — на Нижний Новгород. Ивановский проект показывали на железнодорожном вокзале.",
        "Red points to Ivanovo and black to Nizhny Novgorod. The Ivanovo project was shown at the railway station."
      ]
    ],
    "url": "https://ovcharenko.art/ru/exhibitions/266-egor-koshelev-the-red-and-the-black/overview/",
    "from": "2025-12-10",
    "to": "2026-02-25",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-peredelkino-brodsky",
    "category": "lecture",
    "venueId": "msk-peredelkino-library",
    "title": [
      "Клуб чтения поэзии. Иосиф Бродский",
      "Poetry Reading Club. Joseph Brodsky"
    ],
    "description": [
      [
        "Максим Жуков приглашает читать и обсуждать стихи Иосифа Бродского в библиотеке Дома творчества.",
        "Maxim Zhukov hosts a reading and discussion of Joseph Brodsky’s poems at the House of Creativity library."
      ],
      [
        "Подборка стихов опубликована в анонсе. Встреча на втором этаже Исторического корпуса начинается в 17 часов, нужна регистрация.",
        "The announcement links to a selection of poems. The meeting starts at 5 pm on the second floor of the historic building. Registration is required."
      ]
    ],
    "url": "https://pro-peredelkino.org/events/klub-chteniya-poezii",
    "from": "2026-12-20",
    "to": "2026-12-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-princess",
    "category": "performance",
    "venueId": "msk-zotov",
    "title": [
      "Новогодняя ёлка. Кукольный спектакль и мастер-класс",
      "New Year at Zotov. Puppet Show and Workshop"
    ],
    "description": [
      [
        "19 и 20 декабря куклы сыграют историю Андерсена о принцессе на горошине. Сеансы начинаются в 13 и 15 часов.",
        "On 19 and 20 December, puppets tell Andersen’s story of the princess and the pea. Performances start at 1 and 3 pm."
      ],
      [
        "В мастерской дети познакомятся с русским авангардом и сделают собственную ёлочную игрушку.",
        "In the workshop children will explore the Russian avant-garde and make their own tree ornament."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/novogodnyaya-yolka-kukolnyj-spektakl-i-master-klass/",
    "from": "2026-12-19",
    "to": "2026-12-20",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-me4ta",
    "category": "concert",
    "venueId": "msk-zotov",
    "title": [
      "Группа ME4TA. Новогодний квартирник",
      "ME4TA. A New Year House Concert"
    ],
    "description": [
      [
        "Евгений Цыганов и группа ME4TA выступят на четвёртом этаже «Зотова». Концерт начнётся в 19:30.",
        "Evgeny Tsyganov and ME4TA play on Zotov’s fourth floor from 7:30 pm."
      ],
      [
        "Коллектив вырос из группы POKAPRRЁТ, основанной в 2015 году. Прислушайтесь к ритмам сёрфа и фанка в гитарных партиях.",
        "The band grew out of POKAPRRЁT, formed in 2015. Listen for surf and funk rhythms in the guitar parts."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/gruppa-me4ta-novogodnij-kvartirnik/",
    "from": "2026-12-17",
    "to": "2026-12-17",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-design",
    "category": "lecture",
    "venueId": "msk-zotov",
    "title": [
      "Разбираем конструктивизм. Графический дизайн",
      "Understanding Constructivism. Graphic Design"
    ],
    "description": [
      [
        "Дмитрий Никишов начинает цикл с книжных обложек, рекламы и афиш.",
        "Dmitry Nikishov opens his series with book covers, advertisements and posters."
      ],
      [
        "Проследите, как эксперименты с фотомонтажом переходили в журнальную графику и меняли привычный вид страницы.",
        "Follow experiments in photomontage as they enter magazine design and change the familiar printed page."
      ]
    ],
    "url": "https://centrezotov.ru/events/kurs-razbiraem-konstruktivizm/lekcziya-1-razbiraem-konstruktivizm-graficheskij-dizajn/",
    "from": "2026-12-17",
    "to": "2026-12-17",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-photo",
    "category": "lecture",
    "venueId": "msk-zotov",
    "title": [
      "Разбираем конструктивизм. Фотография и кино",
      "Understanding Constructivism. Photography and Cinema"
    ],
    "description": [
      [
        "Вторая лекция Дмитрия Никишова посвящена поискам нового языка в фотографии и кинематографе.",
        "Dmitry Nikishov’s second lecture explores the search for a new visual language in photography and cinema."
      ],
      [
        "Сравните неподвижный снимок с последовательностью кадров. Какими средствами фотограф передаёт скорость?",
        "Compare a still photograph with a sequence of frames. How does a photographer convey speed?"
      ]
    ],
    "url": "https://centrezotov.ru/events/kurs-razbiraem-konstruktivizm/lekcziya-2-razbiraem-konstruktivizm-fotografiya-i-kino/",
    "from": "2026-12-24",
    "to": "2026-12-24",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-theatre",
    "category": "lecture",
    "venueId": "msk-zotov",
    "title": [
      "Разбираем конструктивизм. Театр",
      "Understanding Constructivism. Theatre"
    ],
    "description": [
      [
        "На третьей встрече Дмитрий Никишов расскажет, как авангард спорил с системой Станиславского.",
        "In the third session Dmitry Nikishov discusses the avant-garde’s challenge to Stanislavsky’s system."
      ],
      [
        "В какой момент костюм и декорация становятся самостоятельными участниками действия? Понаблюдайте за тем, как они направляют движения актёра.",
        "When do costumes and sets become actors in their own right? Watch how they guide the performer’s movements."
      ]
    ],
    "url": "https://centrezotov.ru/events/kurs-razbiraem-konstruktivizm/lekcziya-3-razbiraem-konstruktivizm-teatr/",
    "from": "2027-01-21",
    "to": "2027-01-21",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-architecture",
    "category": "lecture",
    "venueId": "msk-zotov",
    "title": [
      "Разбираем конструктивизм. Архитектура",
      "Understanding Constructivism. Architecture"
    ],
    "description": [
      [
        "Завершающую лекцию цикла Дмитрий Никишов посвятит архитекторам, которые хотели изменить повседневные привычки горожан.",
        "In his final lecture Dmitry Nikishov turns to architects who wanted to change everyday urban habits."
      ],
      [
        "Мысленно пройдите по плану жилого дома. Где проектировщик рассчитывал свести соседей вместе?",
        "Trace an imaginary route through a residential floor plan. Where did the architect expect neighbours to meet?"
      ]
    ],
    "url": "https://centrezotov.ru/events/kurs-razbiraem-konstruktivizm/lekcziya-4-razbiraem-konstruktivizm-arhitektura/",
    "from": "2027-02-04",
    "to": "2027-02-04",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-composer",
    "category": "lecture",
    "venueId": "msk-zotov",
    "title": [
      "50 вещей и явлений, необходимых композитору, и 10, которые ему не нужны",
      "50 Things a Composer Needs and 10 They Don’t"
    ],
    "description": [
      [
        "Настасья Хрущёва представит новую книгу в лектории «Конструктивные разговоры». Встреча начнётся в 19:30.",
        "Nastasya Khrushcheva presents her new book in the Constructive Conversations series at 7:30 pm."
      ],
      [
        "Что определяет ценность музыки? Среди образов, с которыми работает автор, — горящий сад и аполлонический сон.",
        "What gives music its value? The author’s imagery includes a burning garden and an Apollonian dream."
      ]
    ],
    "url": "https://centrezotov.ru/events/konstruktivnye-razgovory/50-veshhej-i-yavlenij-neobhodimyh-kompozitorui-10-kotorye-emu-ne-nuzhny/",
    "from": "2026-12-16",
    "to": "2026-12-16",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-collage",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "Коллаж. Ориентиры",
      "Collage. Bearings"
    ],
    "description": [
      [
        "На творческой встрече для посетителей старшего возраста участники соберут коллаж о предстоящем годе.",
        "Older visitors are invited to assemble a collage about the year ahead."
      ],
      [
        "Каким цветом можно передать спокойствие, а какой фактурой — радость? Занятие начнётся в 13:20.",
        "Which colour conveys calm, and which texture suggests joy? The workshop starts at 1:20 pm."
      ]
    ],
    "url": "https://centrezotov.ru/events/tvorcheskie-vstrechi-dlya-posetitelej-starshego-vozrasta/master-klass-dlya-posetitelej-starshego-vozrasta-kollazhorientiry/",
    "from": "2026-12-22",
    "to": "2026-12-22",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-menagerie",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "Авангардный зверинец",
      "Avant-Garde Menagerie"
    ],
    "description": [
      [
        "В полдень откроется первая детская мастерская январского цикла. Из цветного картона участники соберут ёлочные игрушки.",
        "The first children’s workshop of the January series opens at noon. Participants will make tree ornaments from coloured card."
      ],
      [
        "Каких животных можно узнать по нескольким геометрическим фигурам? Детали игрушки будут двигаться.",
        "Which animals can you recognise from just a few geometric shapes? The ornaments will have moving parts."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/novogodnyaya-masterskaya/master-klass-avangardnyj-zverinecz/",
    "from": "2027-01-03",
    "to": "2027-01-03",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-mobile",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "Супрематические мобили",
      "Suprematist Mobiles"
    ],
    "description": [
      [
        "На второй встрече новогодней мастерской дети проектируют подвесные скульптуры. Среди образцов есть дирижабли 1920-х.",
        "In the second holiday workshop children design suspended sculptures, drawing inspiration from 1920s airships."
      ],
      [
        "Попробуйте сместить точку подвеса. Как уравновесить большую лёгкую деталь и маленькую тяжёлую?",
        "Try shifting the suspension point. How can a large light piece balance a small heavy one?"
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/novogodnyaya-masterskaya/master-klass-suprematicheskie-mobili/",
    "from": "2027-01-04",
    "to": "2027-01-04",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-tote",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "Дизайн зимнего шоппера",
      "Winter Tote Bag Design"
    ],
    "description": [
      [
        "На третьей встрече дети перенесут рисунок на ткань сумки с помощью трафарета.",
        "At the third session children will print a design onto a fabric bag using a stencil."
      ],
      [
        "С тем же приёмом в плакатах и иллюстрациях работали Алиса Порет и Владимир Лебедев. Какие линии останутся после снятия трафарета?",
        "Alisa Poret and Vladimir Lebedev used the technique in posters and illustrations. Which lines will remain once the stencil comes off?"
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/novogodnyaya-masterskaya/master-klass-dizajn-zimnego-shoppera/",
    "from": "2027-01-05",
    "to": "2027-01-05",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-textile",
    "category": "workshop",
    "venueId": "msk-zotov",
    "title": [
      "Рождественский ангел из текстиля",
      "A Christmas Angel in Fabric"
    ],
    "description": [
      [
        "Последнее занятие детской мастерской посвящено домашнему рукоделию. Из фетра, ткани и кружева дети сделают ангела.",
        "The last children’s session explores domestic needlework. Participants make an angel from felt, fabric and lace."
      ],
      [
        "Сравните, как свет проходит сквозь кружево и ложится на плотный фетр. Начало в полдень.",
        "Compare light passing through lace with light falling on dense felt. The session starts at noon."
      ]
    ],
    "url": "https://centrezotov.ru/events/zimnie-kanikuly-v-czentre-zotov-2026-2027/novogodnyaya-masterskaya/master-klass-rozhdestvenskij-angel-iz-tekstilya/",
    "from": "2027-01-06",
    "to": "2027-01-06",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-minor",
    "category": "performance",
    "venueId": "msk-zotov",
    "title": [
      "Минор. Читка неснятого сценария",
      "Minor. A Reading of an Unfilmed Screenplay"
    ],
    "description": [
      [
        "В центре дорожной истории Юлианы Кошкиной — пожилая пианистка из небольшого армянского города.",
        "Yuliana Koshkina’s road story follows an elderly pianist from a small Armenian town."
      ],
      [
        "Владислав Наставшев написал музыку специально для читки и сыграет её вживую. Два показа назначены на 18 и 20 часов.",
        "Vladislav Nastavshev will perform the score he wrote for the reading. The two performances start at 6 and 8 pm."
      ]
    ],
    "url": "https://centrezotov.ru/events/chitki-nesnyatyh-sczenariev-2-0/minor/",
    "from": "2027-01-30",
    "to": "2027-01-30",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-zotov-constructivism",
    "category": "date",
    "venueId": "msk-zotov",
    "title": [
      "Дни конструктивизма",
      "Days of Constructivism"
    ],
    "description": [
      [
        "В честь дня рождения «Зотова» в бывшем хлебозаводе три дня показывали кино, слушали музыку и обсуждали архитектуру.",
        "Zotov celebrated its anniversary with three days of film, music and architectural discussions in the former bakery."
      ],
      [
        "В программу вошли немое кино с живой музыкой, общий коллаж и зарядка по мотивам физкультуры 1920–1930-х годов.",
        "The programme included silent film with live music, a collective collage and morning exercises inspired by the 1920s and 1930s."
      ]
    ],
    "url": "https://centrezotov.ru/events/uikend-dni-konstruktivizma/",
    "from": "2026-11-20",
    "to": "2026-11-22",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-vitberg-classicism",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Александр Витберг и русская церковная архитектура эпохи классицизма",
      "Alexander Vitberg and Russian Neoclassical Church Architecture"
    ],
    "description": [
      [
        "Кирилл Постернак проследил истоки проекта храма Христа Спасителя на Воробьёвых горах.",
        "Kirill Posternak traced the origins of the design for a Cathedral of Christ the Saviour on the Sparrow Hills."
      ],
      [
        "Отправной точкой стали церковные постройки начала царствования Екатерины II. Какие решения перекочевали в проект Витберга?",
        "Churches from the early reign of Catherine II were the starting point. Which ideas found their way into Vitberg’s design?"
      ]
    ],
    "url": "https://muar.ru/lectures/lektsii-k-vystavke-aleksandr-vitberg-prometey-vorobyevykh-gor/aleksandr-vitberg-i-russkaya-tserkovnaya-arkhitektura-epokhi-klassitsizma/",
    "from": "2026-11-19",
    "to": "2026-11-19",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "msk-vitberg-fire",
    "category": "lecture",
    "venueId": "msk-shchusev",
    "title": [
      "Послепожарная Москва. Плоды Просвещения",
      "Moscow after the Fire. Fruits of the Enlightenment"
    ],
    "description": [
      [
        "Историк Михаил Калинин рассказал о садах, жилых и общественных зданиях, изменивших Москву после пожара 1812 года.",
        "Historian Mikhail Kalinin discussed the gardens, homes and public buildings that transformed Moscow after the fire of 1812."
      ],
      [
        "Среди героев лекции — Осип Бове и Евграф Тюрин. Где на современных улицах ещё можно узнать московский ампир?",
        "The talk featured Osip Bove and Yevgraf Tyurin. Where on today’s streets can you still recognise Moscow Empire style?"
      ]
    ],
    "url": "https://muar.ru/lectures/lektsii-k-vystavke-aleksandr-vitberg-prometey-vorobyevykh-gor/poslepozharnaya-moskva-plody-prosveshcheniya-/",
    "from": "2026-11-29",
    "to": "2026-11-29",
    "checked": "2026-12-15",
    "workIds": []
  },
  {
    "id": "spb-harley",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Harley-Davidson. Дух свободы",
      "Harley-Davidson. Spirit of Freedom"
    ],
    "from": "2026-10-10",
    "to": "2027-01-24",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/290426/",
    "description": [
      [
        "Заводские мотоциклы стоят рядом с машинами, которые владельцы переделали на свой вкус.",
        "Stock motorcycles share the floor with bikes customised by their owners."
      ],
      [
        "Сверьте силуэт одного мотоцикла с архивной фотографией. Что выдаёт руку владельца?",
        "Compare one silhouette with an archival photograph. What gives away the owner’s hand?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-kim-shine",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Ким Бёнхо. Блеск",
      "Kim Byoungho. Shine"
    ],
    "from": "2026-11-20",
    "to": "2027-03-21",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/22092501/",
    "description": [
      [
        "Для круглого зала корейский художник собрал сад из гладких, отражающих свет форм.",
        "The Korean artist has assembled a garden of polished, reflective forms for the circular gallery."
      ],
      [
        "Пройдите вдоль стены и проследите, где исчезает граница между объектом и отражением.",
        "Walk along the wall and watch the boundary between an object and its reflection disappear."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-threads",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Переплетения. Арт-объекты из текстиля",
      "Interweaving. Textile Art Objects"
    ],
    "from": "2026-09-04",
    "to": "2027-01-10",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/280526/",
    "description": [
      [
        "На пятом этаже соседствуют вышивка, ткачество, войлок и рисунки из натянутых нитей.",
        "Embroidery, weaving, felt and string art meet on the fifth floor."
      ],
      [
        "Выберите две работы и сравните, как в одной нить рисует линию, а в другой держит форму.",
        "Pick two works and compare how thread draws a line in one and holds a shape together in the other."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-vasin",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Вася Васин. Рыбы и кирпичи",
      "Vasya Vasin. Fish and Bricks"
    ],
    "from": "2026-11-06",
    "to": "2027-02-07",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/231025/",
    "description": [
      [
        "Первую персональную выставку музыканта Васи Васина объединяет повторяющийся образ рыбы.",
        "A recurring fish connects the paintings in musician Vasya Vasin’s first solo show."
      ],
      [
        "Отыщите вытянутый силуэт там, где цвет уже почти превратил его в абстракцию.",
        "Look for the elongated silhouette where colour has almost turned it into an abstraction."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-zaytsev",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Пётр Зайцев. Формы жизни",
      "Pyotr Zaytsev. Forms of Life"
    ],
    "from": "2026-11-07",
    "to": "2027-02-07",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/190826/",
    "description": [
      [
        "Большую часть этих бетонных скульптур Зайцев придумал для городских пространств. Их первый зритель — прохожий.",
        "Zaytsev designed most of these concrete sculptures for public spaces. Their first viewer is a passer-by."
      ],
      [
        "Посмотрите на одну фигуру с двух концов зала. Как скульптор передаёт нежность тяжёлым материалом?",
        "Look at a figure from opposite ends of the room. How does the sculptor express tenderness in such a heavy material?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-ponomarenko",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Виктор Пономаренко. Наблюдатели",
      "Viktor Ponomarenko. Observers"
    ],
    "from": "2026-11-27",
    "to": "2027-02-14",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/01062602/",
    "description": [
      [
        "Пономаренко строит фантастические пейзажи по образцу голландской живописи XVII века.",
        "Ponomarenko builds imaginary landscapes on the model of seventeenth-century Dutch painting."
      ],
      [
        "Присмотритесь к повседневным вещам. Какая из них первой выдаёт наш век?",
        "Take a closer look at the everyday objects. Which one gives away our century first?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-robino",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Массимилиано Робино. Уроки пластики",
      "Massimiliano Robino. Lessons in Plasticity"
    ],
    "from": "2026-11-28",
    "to": "2027-02-14",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/01062603/",
    "description": [
      [
        "Робино соединяет масляную краску с термоплавким пластиком. На тёмном фоне вырастают рельефные линии.",
        "Robino combines oil paint with hot-melt plastic. Raised lines grow out of a dark ground."
      ],
      [
        "Проследите одно разветвление до конца. На что оно похоже вблизи — на корень, сосуд или трещину?",
        "Follow one branch to its tip. Up close, does it resemble a root, a vein or a crack?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-pustovoit",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Даша Пустовойт. Тиндер для русалки",
      "Dasha Pustovoit. Tinder for a Mermaid"
    ],
    "from": "2026-12-11",
    "to": "2027-02-28",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/051125/",
    "description": [
      [
        "В лесу Пустовойт русалки и лешие смотрят на светящиеся экраны.",
        "In Pustovoit’s forest, mermaids and woodland spirits gaze into glowing screens."
      ],
      [
        "Художница сравнивает чащу с сетью, в которой легко заблудиться. Где на картине проходит тропа?",
        "The artist likens the thicket to a digital network where it is easy to get lost. Can you trace a path across the painting?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-golovin",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Алексей Головин. Предел прочности",
      "Alexey Golovin. Breaking Point"
    ],
    "from": "2026-12-18",
    "to": "2027-03-14",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/01062604/",
    "description": [
      [
        "Бывший главный инженер Алексей Головин обращается к воспоминаниям детства и опыту выживания.",
        "Former chief engineer Alexey Golovin draws on childhood memories and the experience of survival."
      ],
      [
        "Один из его материалов — саморезы. Найдите место, где отдельные крепления складываются в изображение.",
        "Self-tapping screws are among his materials. Look for the point where individual fasteners merge into an image."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-golovkin",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Данил Головкин. Фрагменты",
      "Danil Golovkin. Fragments"
    ],
    "from": "2026-12-18",
    "to": "2027-03-14",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/120526/",
    "description": [
      [
        "В модных съёмках Головкин экспериментирует со светом и цветом. Среди его моделей — Аня Тейлор-Джой и Одетт Павлова.",
        "Golovkin experiments with light and colour in fashion shoots with models including Anya Taylor-Joy and Odette Pavlova."
      ],
      [
        "Выберите кадр и сначала проследите взглядом линии композиции. Куда они ведут?",
        "Pick a frame and trace the lines of the composition. Where do they lead?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-huang",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Хуан Юйлун. Оставьте меня в покое",
      "Huang Yulong. Leave Me Alone"
    ],
    "from": "2027-01-22",
    "to": "2027-05-23",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/030826/",
    "description": [
      [
        "Китайский скульптор возвращается к образу горожанина в худи. Одежда скрывает индивидуальные черты.",
        "The Chinese sculptor returns to the figure of a city dweller in a hoodie. The garment conceals individual features."
      ],
      [
        "Под капюшоном зрителя ждёт пустота или собственное отражение. Как меняется встреча с фигурой?",
        "Beneath the hood visitors find either emptiness or their own reflection. How does that change the encounter?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-erarta-prize",
    "venueId": "spb-erarta",
    "category": "exhibition",
    "title": [
      "Эрарта Премия — 2027",
      "Erarta Prize 2027"
    ],
    "from": "2027-02-05",
    "to": "2027-06-06",
    "url": "https://www.erarta.com/ru/calendar/exhibitions/detail/140926/",
    "description": [
      [
        "На ежегодной выставке жюри составляют зрители. В 2027 году призовой фонд для авторов равен 3,5 миллиона рублей.",
        "Visitors form the jury for this annual show. The 2027 prize fund for artists is 3.5 million roubles."
      ],
      [
        "Сначала выберите по одной работе молча. Затем объясните друг другу свой выбор с помощью одной детали.",
        "Each pick a work in silence. Then use a single detail to explain your choice to one another."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-allochory",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Виктория Бегальская и Александр Вилкин. Аллохория",
      "Victoria Begalskaya and Alexander Vilkin. Allochory"
    ],
    "from": "2026-09-19",
    "to": "2026-11-20",
    "url": "https://www.gisich.com/ru/exhibitions/561/",
    "description": [
      [
        "Название заимствовано у ботаников. Аллохория — перенос семян с помощью ветра, воды или живых существ.",
        "The title comes from botany. Allochory is the dispersal of seeds by wind, water or living things."
      ],
      [
        "В картинах один сюжет перетекает в другой. Какой фрагмент зритель уносит с собой?",
        "Scenes flow into one another in these paintings. Which fragment does the visitor carry away?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-pushnitsky",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Виталий Пушницкий. Земля",
      "Vitaly Pushnitsky. Earth"
    ],
    "from": "2026-06-12",
    "to": "2026-09-10",
    "url": "https://www.gisich.com/ru/exhibitions/546/",
    "description": [
      [
        "В проекте встретились живопись, графика, видео и керамика. В работе участвовала гончар Вера Светлова.",
        "Painting, works on paper, video and ceramics came together in a project with potter Vera Svetlova."
      ],
      [
        "Сравните название выставки с названиями картин «Семена» и «Остров. Сатурн». Где земля становится планетой?",
        "Compare the title with the paintings Seeds and Island. Saturn. When does earth become a planet?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-shvetsov",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Пётр Швецов. № 14",
      "Pyotr Shvetsov. No. 14"
    ],
    "from": "2026-02-21",
    "to": "2026-05-11",
    "url": "https://www.gisich.com/ru/exhibitions/535/",
    "description": [
      [
        "Швецов вернулся к болотам, которые впервые показал петербургской публике в 2009 году.",
        "Shvetsov returned to the swamps he first showed in St Petersburg in 2009."
      ],
      [
        "В тексте к выставке Александр Дашевский вспоминает книгу ботаника Владимира Сукачёва 1926 года. Каким могло бы быть наглядное пособие о болоте?",
        "Alexander Dashevsky’s essay recalls a 1926 book by botanist Vladimir Sukachev. What would a visual guide to a swamp look like?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-koshenkova",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Мария Кошенкова. Virkelig/Uvirkeligt",
      "Maria Koshenkova. Virkelig/Uvirkeligt"
    ],
    "from": "2025-09-27",
    "to": "2026-02-08",
    "url": "https://www.gisich.com/ru/exhibitions/524/",
    "description": [
      [
        "В центре рассказа о Кошенковой — её выбор стекла в годы учёбы в Академии Штиглица.",
        "The gallery essay traces Koshenkova’s choice of glass as a student at the Stieglitz Academy."
      ],
      [
        "Из-за нехватки материала она использовала экраны старых телевизоров, осколки бутылок и оконных стёкол. Сравните их прозрачность мысленно.",
        "When material was scarce she worked with old TV screens, bottle fragments and broken windowpanes. Imagine their different degrees of transparency."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-gorshkov",
    "venueId": "spb-marina-gisich",
    "category": "exhibition",
    "title": [
      "Горшков²",
      "Gorshkov²"
    ],
    "from": "2025-06-07",
    "to": "2025-08-25",
    "url": "https://www.gisich.com/ru/exhibitions/502/",
    "description": [
      [
        "Иван и Сергей Горшковы сделали новые работы по мотивам произведений друг друга.",
        "Ivan and Sergey Gorshkov made new works in response to each other’s art."
      ],
      [
        "Попробуйте собрать пару по фотографиям галереи. Что в работе сына пришло из мастерской отца?",
        "Try pairing the works in the gallery photographs. What in the son’s work came from his father’s studio?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-yesenins-women",
    "venueId": "spb-mikhailovsky",
    "category": "performance",
    "title": [
      "Женщины Есенина",
      "Yesenin’s Women"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://mikhailovsky.ru/afisha/performances/detail/2775266/",
    "description": [
      [
        "На гастролях МХАТа Горького Сергея Есенина играет Иван Серёдкин. Режиссёр спектакля — Галина Полищук.",
        "Ivan Seryodkin plays Sergei Yesenin in Galina Polishchuk’s touring production for the Gorky Moscow Art Theatre."
      ],
      [
        "В списке действующих лиц рядом стоят мать поэта, Айседора Дункан и Зина Райх. Чьи воспоминания меняют ваш взгляд на героя?",
        "The cast list places the poet’s mother alongside Isadora Duncan and Zinaida Reich. Whose recollections change how you see him?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-arts-square-nutcracker",
    "venueId": "spb-mikhailovsky",
    "category": "performance",
    "title": [
      "Щелкунчик · фестиваль «Площадь Искусств»",
      "The Nutcracker · Arts Square Festival"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://mikhailovsky.ru/afisha/performances/detail/2775271/",
    "description": [
      [
        "В программе XXVI зимнего фестиваля — двухактный балет Чайковского. За пультом Михаил Татарников.",
        "The 26th winter festival presents Tchaikovsky’s two-act ballet with Mikhail Tatarnikov conducting."
      ],
      [
        "17 декабря Машу танцует Валерия Запасникова, Щелкунчика и Принца — Гильерме Висенте. Проследите, как меняется пластика одной и той же фигуры.",
        "On 17 December Valeria Zapasnikova dances Masha, with Guilherme Vicente as the Nutcracker and the Prince. Watch how the same dancer’s movement changes."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-zakharova-repin",
    "venueId": "spb-mikhailovsky",
    "category": "concert",
    "title": [
      "Светлана Захарова и Вадим Репин. Па-де-де на пальцах и для пальцев",
      "Svetlana Zakharova and Vadim Repin. Pas de Deux for Toes and Fingers"
    ],
    "from": "2027-01-15",
    "to": "2027-01-15",
    "url": "https://mikhailovsky.ru/afisha/performances/detail/2876294/",
    "description": [
      [
        "Скрипач и балерина впервые представляют петербургской публике совместную программу в Михайловском театре.",
        "A violinist and a ballerina bring their joint programme to St Petersburg for the first time at the Mikhailovsky."
      ],
      [
        "Выберите один пассаж. Попробуйте по движениям смычка угадать момент следующего шага.",
        "Choose one passage. Can you anticipate the next step by following the bow?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-magic-flute",
    "venueId": "spb-mikhailovsky",
    "category": "performance",
    "title": [
      "Волшебная флейта",
      "The Magic Flute"
    ],
    "from": "2026-12-21",
    "to": "2026-12-21",
    "url": "https://mikhailovsky.ru/afisha/performances/detail/2775289/",
    "description": [
      [
        "Оперу Моцарта поют на немецком языке с русскими субтитрами. В этом составе Тамино — Егор Мартыненко, Папагено — Артём Савченко.",
        "Mozart’s opera is sung in German with Russian surtitles. Egor Martynenko sings Tamino and Artyom Savchenko sings Papageno."
      ],
      [
        "Сравните, как двое героев ведут музыкальный разговор. Где голос приближается к обычной речи?",
        "Compare the way the two characters carry on a musical conversation. When does the voice come close to everyday speech?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-snowfall",
    "venueId": "spb-mikhailovsky",
    "category": "concert",
    "title": [
      "А снег идёт",
      "And the Snow Falls"
    ],
    "from": "2026-12-23",
    "to": "2026-12-23",
    "url": "https://mikhailovsky.ru/afisha/performances/detail/2794545/",
    "description": [
      [
        "Валентин Богданов дирижирует зимней программой солистов Михайловского театра.",
        "Valentin Bogdanov conducts a winter programme with the Mikhailovsky’s soloists."
      ],
      [
        "Среди участников вечера — Полина Лаптева и Егор Мартыненко. Запомните мелодию, которую узнаете по первым тактам.",
        "The line-up includes Polina Lapteva and Egor Martynenko. Listen for a melody you can name from its opening bars."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-bdt-heart",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Материнское сердце",
      "A Mother’s Heart"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://bdt.spb.ru/spektakli/materinskoe-serdtse/",
    "description": [
      [
        "Андрей Могучий соединяет рассказы Василия Шукшина с текстами Николая и Елены Рерих и стихами Козьмы Пруткова.",
        "Andrey Moguchy combines Vasily Shukshin’s stories with texts by Nicholas and Helena Roerich and poems by Kozma Prutkov."
      ],
      [
        "Сценографию и костюмы создал Александр Шишкин. Найдите деталь одежды, которая рифмуется с декорацией.",
        "Alexander Shishkin designed both sets and costumes. Look for a detail of dress that echoes the set."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-backstage",
    "venueId": "spb-bdt-fontanka",
    "category": "tour",
    "title": [
      "Путешествие за кулисы БДТ",
      "Behind the Scenes at the BDT"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://bdt.spb.ru/spektakli/puteshestvie-za-kulisy-bdt/",
    "description": [
      [
        "Ирина Шимбаревич ведёт авторскую программу об истории труппы и работе театральных мастерских.",
        "Irina Shimbarevich leads a session on the company’s history and the work of the theatre’s workshops."
      ],
      [
        "Здесь можно узнать, чем заняты бутафоры, гримёры и костюмеры до выхода актёра. Встреча 19 декабря в 13:00.",
        "Discover what prop makers, make-up artists and dressers do before the actor steps on stage. The tour starts at 13:00 on 19 December."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-crime",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Преступление и наказание",
      "Crime and Punishment"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://bdt.spb.ru/spektakli/prestuplenie-i-nakazanie/",
    "description": [
      [
        "Японский режиссёр Мотои Миура сам написал инсценировку романа Достоевского.",
        "Japanese director Motoi Miura wrote his own adaptation of Dostoevsky’s novel."
      ],
      [
        "Подзаголовок обращает внимание на сны и страдания Раскольникова. По какому признаку на сцене можно узнать сон?",
        "The subtitle draws attention to Raskolnikov’s dreams and suffering. What stage cue might tell you that a dream has begun?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-glory",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Слава",
      "Glory"
    ],
    "from": "2026-12-23",
    "to": "2026-12-23",
    "url": "https://bdt.spb.ru/spektakli/slava/",
    "description": [
      [
        "Константин Богомолов поставил на Основной сцене пьесу Виктора Гусева. В составе 23 декабря — Нина Усатова и Валерий Дегтярь.",
        "Konstantin Bogomolov stages Viktor Gusev’s play on the Main Stage. The 23 December cast includes Nina Usatova and Valery Degtyar."
      ],
      [
        "Режиссёр сравнивает устройство пьесы с голливудским кино. Найдите два эпизода, которые рифмуются между собой.",
        "The director compares the structure of the play to a Hollywood film. Find two scenes that rhyme with one another."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-games",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Ф.М. Игры",
      "F.M. Games"
    ],
    "from": "2026-12-23",
    "to": "2026-12-23",
    "url": "https://bdt.spb.ru/spektakli/fm-igry/",
    "description": [
      [
        "В хореодраме Евгения Козлова на Малой сцене встречаются «Игрок» и «Преступление и наказание». Пьесу написала Дарья Гриза.",
        "The Gambler meets Crime and Punishment on the Small Stage in Evgeny Kozlov’s dance drama, written by Darya Griza."
      ],
      [
        "Поищите повторяющийся жест. Сохраняет ли он значение при переходе от одного романа к другому?",
        "Look for a recurring gesture. Does it mean the same thing as the action moves from one novel to the other?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-happiness",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Счастье",
      "Happiness"
    ],
    "from": "2026-12-25",
    "to": "2026-12-27",
    "url": "https://bdt.spb.ru/spektakli/schaste/",
    "description": [
      [
        "Спектакль вырос из «Синей птицы» Мориса Метерлинка. Накануне Нового года в дом героев залетает птица.",
        "The production grew out of Maurice Maeterlinck’s The Blue Bird. A bird flies into a family home just before New Year."
      ],
      [
        "Авторы изменили сюжет и добавили персонажей. Сравните первую встречу с птицей и тот эпизод, который вы помните по книге.",
        "The creators changed the plot and added characters. Compare the first encounter with the bird to the scene you remember from the book."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-human-voice",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Человеческий голос",
      "The Human Voice"
    ],
    "from": "2026-12-26",
    "to": "2026-12-27",
    "url": "https://bdt.spb.ru/spektakli/chelovecheskiy-golos/",
    "description": [
      [
        "Елизавета Мороз превратила пьесу Жана Кокто в монооперу для драматической актрисы и фортепиано.",
        "Elizaveta Moroz turned Jean Cocteau’s play into a monodrama in music for actress and piano."
      ],
      [
        "На Малой сцене прислушайтесь к паузам между голосом и инструментом. Театр предупреждает о вспышках и частом мерцании света.",
        "On the Small Stage, listen to the pauses between voice and piano. The theatre warns of bright flashes and rapidly flickering lights."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-sisters",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Три сестры",
      "Three Sisters"
    ],
    "from": "2026-12-29",
    "to": "2026-12-29",
    "url": "https://bdt.spb.ru/spektakli/tri-sestry/",
    "description": [
      [
        "Владимир Панков сохраняет чеховский текст и костюмы начала XX века. В доме Прозоровых режиссёр слышит многоголосие.",
        "Vladimir Pankov keeps Chekhov’s text and early twentieth-century costumes. He hears a polyphony of voices in the Prozorov home."
      ],
      [
        "Попробуйте следить за одной сестрой и тогда, когда говорят другие. Что она добавляет к разговору молча?",
        "Follow one sister even as the others speak. What does she add to the conversation in silence?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-luxembourg",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Люксембургский сад",
      "Luxembourg Gardens"
    ],
    "from": "2026-12-29",
    "to": "2026-12-29",
    "url": "https://bdt.spb.ru/spektakli/lyuksemburgskiy-sad/",
    "description": [
      [
        "В лирической комедии по пьесе Александра и Льва Шаргородских Георгий Штиль играет одинокого эмигранта в Париже.",
        "Georgy Shtil plays a lonely émigré in Paris in this lyrical comedy after Alexander and Lev Shargorodsky."
      ],
      [
        "Постановку приурочили к 85-летию актёра. На Малой сцене его партнёрами стали молодые артисты БДТ.",
        "Created for Shtil’s 85th birthday, the production pairs him with younger BDT actors on the Small Stage."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-kaplan",
    "venueId": "spb-bdt-fontanka",
    "category": "performance",
    "title": [
      "Джордж Каплан",
      "George Kaplan"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://bdt.spb.ru/spektakli/dzhordzh-kaplan/",
    "description": [
      [
        "У Фредерика Соннтага одна загадка объединяет активистов, сценаристов и членов тайного правительства. В БДТ пьесу поставил Арсений Бехтерев.",
        "One mystery links activists, screenwriters and a secret government in Frédéric Sonntag’s play, directed at the BDT by Arseny Bekhterev."
      ],
      [
        "Прислушайтесь к имени из заглавия. Как меняется его смысл в каждой компании?",
        "Listen for the name in the title. How does its meaning shift from group to group?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-opera",
    "venueId": "spb-bdt-fontanka",
    "category": "concert",
    "title": [
      "Из другой оперы",
      "From Another Opera"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://bdt.spb.ru/spektakli/iz-drugoy-opery/",
    "description": [
      [
        "В 17:30 за пульт оркестра «Северная Симфония» Театра имени Шаляпина встанет Фабио Мастранджело.",
        "At 17:30 Fabio Mastrangelo takes the podium with the Chaliapin Theatre’s Northern Sinfonia."
      ],
      [
        "В воображаемом кафе на сцене БДТ собираются герои опер, оперетт и мюзиклов. Все получили приглашения с шифром.",
        "Characters from operas, operettas and musicals gather in an imaginary café on the BDT stage. Each has received a coded invitation."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-nothing",
    "venueId": "spb-bdt-kamenny",
    "category": "performance",
    "title": [
      "Ничего этого не будет",
      "None of This Will Happen"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://bdt.spb.ru/spektakli/nichego-etogo-ne-budet/",
    "description": [
      [
        "Роман Михайлов написал текст специально для БДТ и сам поставил спектакль. Его герой уезжает из города в деревню.",
        "Roman Mikhailov wrote the text for the BDT and directed the production himself. His protagonist leaves town for a village."
      ],
      [
        "По вечерам жители смотрят странные спектакли в клубе. Заметьте момент, когда герой становится зрителем.",
        "In the evenings the villagers watch strange shows at their club. Notice when the protagonist becomes a spectator."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-zholdak",
    "venueId": "spb-bdt-kamenny",
    "category": "performance",
    "title": [
      "Сны Жолдака. Похитители чувств",
      "Zholdak Dreams. Thieves of Feelings"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://bdt.spb.ru/spektakli/sny-zholdaka-pokhititeli-chuvstv/",
    "description": [
      [
        "В основе спектакля Андрия Жолдака — комедия Карло Гольдони «Слуга двух господ».",
        "Andriy Zholdak’s production takes its cue from Carlo Goldoni’s comedy The Servant of Two Masters."
      ],
      [
        "За роль Панталоне Андрей Аршинников получил премию «Прорыв». По каким жестам вы узнаете этот персонаж?",
        "Andrey Arshinnikov won the Proryv award for playing Pantalone. Which gestures give this character away?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-brain",
    "venueId": "spb-bdt-kamenny",
    "category": "performance",
    "title": [
      "Женщина и мозг",
      "Woman and Brain"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://bdt.spb.ru/spektakli/zhenshchina-i-mozg/",
    "description": [
      [
        "Кирилл Вытоптов поставил пьесу «Женщина-Фауст разговаривает со своим мозгом» в Каменноостровском театре.",
        "Kirill Vytoptov stages Woman-Faust Talks to Her Brain at the Kamennoostrovsky Theatre."
      ],
      [
        "Героиня ведёт журнальную колонку и мечтает стать писательницей. С какого момента разговор с собой звучит как спор?",
        "The protagonist writes a magazine column and dreams of becoming an author. When does a conversation with oneself sound like an argument?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-if-only",
    "venueId": "spb-bdt-kamenny",
    "category": "performance",
    "title": [
      "Если бы знать… Разговор с Олегом Басилашвили",
      "If Only We Knew… A Conversation with Oleg Basilashvili"
    ],
    "from": "2026-12-24",
    "to": "2026-12-24",
    "url": "https://bdt.spb.ru/spektakli/esli-by-znat-razgovory-s-olegom-basilashvili-/",
    "description": [
      [
        "Олег Басилашвили обращается к стихам Пушкина, Есенина, Маяковского, Евтушенко и Бродского.",
        "Oleg Basilashvili turns to poetry by Pushkin, Yesenin, Mayakovsky, Yevtushenko and Brodsky."
      ],
      [
        "Попробуйте узнать смену автора по ритму чтения. Вечер на Второй сцене начинается в 19:00.",
        "Try to hear the change of poet in the rhythm of the reading. The evening begins at 19:00 on the Second Stage."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-bdt-mozart",
    "venueId": "spb-bdt-kamenny",
    "category": "performance",
    "title": [
      "Опыты драматических изучений. Моцарт и Сальери",
      "Dramatic Studies. Mozart and Salieri"
    ],
    "from": "2026-12-29",
    "to": "2026-12-30",
    "url": "https://bdt.spb.ru/spektakli/opyty-dramaticheskikh-izucheniy-motsart-i-saleri-2/",
    "description": [
      [
        "Александра Толстошева возвращает героев Пушкина в пространство, где они два века повторяют одну историю.",
        "Alexandra Tolstosheva returns Pushkin’s characters to a space where they have replayed the same story for two centuries."
      ],
      [
        "Отметьте, чем два повтора одной ситуации отличаются друг от друга. В составе — Андрей Феськов, Павел Юринов и Владимир Розанов.",
        "Notice what changes when the same situation recurs. The cast includes Andrey Feskov, Pavel Yurinov and Vladimir Rozanov."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://bdt.spb.ru/afisha/"
  },
  {
    "id": "spb-dmitriev",
    "venueId": "spb-sheremetev-palace",
    "category": "exhibition",
    "title": [
      "Долгая счастливая жизнь художника Дмитриева. 1900–1948",
      "The Long Happy Life of the Artist Dmitriev. 1900–1948"
    ],
    "from": "2026-11-13",
    "to": "2027-04-06",
    "url": "https://theatremuseum.ru/exposition/dmitriev",
    "description": [
      [
        "Театральный художник Владимир Дмитриев оформил около 150 спектаклей. Он работал с Мейерхольдом, Станиславским и Немировичем-Данченко.",
        "Stage designer Vladimir Dmitriev created sets for around 150 productions. He worked with Meyerhold, Stanislavsky and Nemirovich-Danchenko."
      ],
      [
        "Сравните опыты с Мейерхольдом и поздние оперные проекты для Большого театра. Сколько свободного места художник оставляет актёру?",
        "Compare his experiments with Meyerhold and later opera designs for the Bolshoi. How much open space does he leave for a performer?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-music-collection",
    "venueId": "spb-sheremetev-palace",
    "category": "tour",
    "title": [
      "Шедевры музыкальной коллекции",
      "Highlights of the Musical Instrument Collection"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/masterpiece",
    "description": [
      [
        "В 13:00 в Шереметевском дворце расскажут, как складывалось собрание музыкальных инструментов. Его история восходит к эпохе Александра III.",
        "A 13:00 tour of Sheremetev Palace traces the origins of the instrument collection to the reign of Alexander III."
      ],
      [
        "Здесь хранятся инструменты композиторов и членов императорской семьи. Поищите на этикетке имя владельца и имя мастера.",
        "The collection includes instruments owned by composers and members of the imperial family. Look for both owner and maker on a label."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-palace-history",
    "venueId": "spb-sheremetev-palace",
    "category": "tour",
    "title": [
      "Шереметевский дворец в истории Санкт-Петербурга",
      "Sheremetev Palace in the History of St Petersburg"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/palace_history",
    "description": [
      [
        "Маршрут по парадным залам начинается в 15:00. Через отделку комнат экскурсовод рассказывает о владельцах дома.",
        "The 15:00 tour uses the decoration of the state rooms to tell the story of the owners."
      ],
      [
        "В программу входят две частные коллекции декоративного искусства. Попробуйте найти различия во вкусах собирателей.",
        "Two private collections of decorative art feature on the route. Can you detect a difference in the collectors’ tastes?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-fontanny-house",
    "venueId": "spb-sheremetev-palace",
    "category": "tour",
    "title": [
      "Фонтанный дом — родовое гнездо графов Шереметевых",
      "The Fountain House and the Sheremetev Family"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/fontannyy_dom",
    "description": [
      [
        "Вечерняя экскурсия в 19:00 посвящена семейным историям хозяев усадьбы на Фонтанке.",
        "The 19:00 evening tour explores family stories from the estate on the Fontanka."
      ],
      [
        "В рамках проекта «Береженая вещь» во дворец вернулись мемориальные предметы из музея-заповедника «Останкино и Кусково». Найдите на этикетке название музея, предоставившего вещь.",
        "Personal effects returned to the palace from the Ostankino and Kuskovo Museum Reserve for the project. Look for the lending institution on the label."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-sheremetev-music",
    "venueId": "spb-sheremetev-palace",
    "category": "tour",
    "title": [
      "Музыкальные традиции рода Шереметевых",
      "The Sheremetev Family’s Musical Traditions"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://theatremuseum.ru/event/Sheremetev-music-traditions",
    "description": [
      [
        "Экскурсия в 17:00 начинается с истории крепостного театра XVIII века и ведёт к музыкальному салону следующего столетия.",
        "The 17:00 tour leads from an eighteenth-century serf theatre to a nineteenth-century music salon."
      ],
      [
        "Среди гостей дома были Глинка, Берлиоз, Роберт и Клара Шуман. Сравните акустику музыкальной гостиной и домовой церкви.",
        "Visitors included Glinka, Berlioz, Robert and Clara Schumann. Compare the acoustics of the music room and the private chapel."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-dmitriev-walk",
    "venueId": "spb-sheremetev-palace",
    "category": "tour",
    "title": [
      "Экскурсия по выставке Владимира Дмитриева",
      "A Tour of the Vladimir Dmitriev Exhibition"
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://theatremuseum.ru/event/dmitriev",
    "description": [
      [
        "В 17:30 начнётся часовая экскурсия по выставке сценографа в Музее музыки. Возрастная отметка музея — 16+.",
        "An hour-long tour of the stage designer’s exhibition starts at 17:30 in the Museum of Music. The museum lists it for ages 16 and over."
      ],
      [
        "Выберите один спектакль и запомните три имени — художника, режиссёра и композитора. Как распределялась работа над постановкой?",
        "Choose a production and remember its designer, director and composer. How did they divide the work?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-stage-magic",
    "venueId": "spb-theatre-museum",
    "category": "exhibition",
    "title": [
      "Волшебный мир театра",
      "The Magical World of Theatre"
    ],
    "from": "2026-10-07",
    "to": "2027-07-23",
    "url": "https://theatremuseum.ru/exposition/mirteatra",
    "description": [
      [
        "За кулисами Красного зала макеты и подлинные вещи рассказывают, как менялось устройство сцены со времён Античности.",
        "Backstage at the Red Hall, models and original artefacts trace the changing shape of the stage since antiquity."
      ],
      [
        "Поищите механизмы, с помощью которых театр имитировал звуки природы и шум машин. Как отличить один эффект от другого?",
        "Look for the devices used to imitate natural sounds and industrial noise. How can you tell the effects apart?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatremuseum.ru/exposition"
  },
  {
    "id": "spb-ballet-earthly-gods",
    "venueId": "spb-theatre-museum",
    "category": "exhibition",
    "title": [
      "Балет. Земные боги",
      "Ballet. Earthly Gods"
    ],
    "from": "2026-06-03",
    "to": "2027-01-31",
    "url": "https://theatremuseum.ru/exposition/bogi",
    "description": [
      [
        "Выставка прослеживает, как менялись мужские партии в советском балете 1930–1970-х годов. Среди героев — Вахтанг Чабукиани и Владимир Васильев.",
        "The exhibition traces male roles in Soviet ballet from the 1930s to the 1970s through dancers including Vakhtang Chabukiani and Vladimir Vasiliev."
      ],
      [
        "Как различаются позы гладиатора, революционера и покорителя космоса? Сравните линию плеч и положение рук.",
        "How do a gladiator, a revolutionary and a space explorer stand? Compare the line of the shoulders and the position of the arms."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-video-lecture",
    "venueId": "spb-theatre-museum",
    "category": "lecture",
    "title": [
      "Видеолекторий Театрального музея",
      "Theatre Museum Video Lecture"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/videolectory_TM_12",
    "description": [
      [
        "В среду в 18:00 хранитель музея комментирует показ из цикла записей балетов, опер, концертов и фильмов.",
        "At 18:00 on Wednesday a museum curator introduces a screening from a series covering ballet, opera, concerts and film."
      ],
      [
        "Название записи на эту дату в карточке не указано. Стоит уточнить программу в кассе музея.",
        "The listing gives no title for this date. Check the programme with the museum box office."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-theatre-scents",
    "venueId": "spb-theatre-museum",
    "category": "tour",
    "title": [
      "Ароматы и тайны звёзд театра",
      "Scents and Secrets of Theatre Stars"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/TM-parfumexcursion",
    "description": [
      [
        "Юлия Журавлёва собрала десять ароматов для экскурсии о людях сцены. Начало в 19:00.",
        "Yulia Zhuravlyova selected ten scents for a 19:00 tour about the people of the stage."
      ],
      [
        "В программе есть старинные духи и специально созданные ароматы. Уточните, где сохранился оригинал и где запах воссоздали.",
        "The selection includes vintage perfumes and specially created scents. Ask which are originals and which have been recreated."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-ballet-walk",
    "venueId": "spb-theatre-museum",
    "category": "tour",
    "title": [
      "Экскурсия «Балет. Земные боги»",
      "Ballet. Earthly Gods · Guided Tour"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://theatremuseum.ru/event/bogi-excursionprogram",
    "description": [
      [
        "В 17:00 экскурсовод проведёт по выставке о мужском танце XX века.",
        "At 17:00 a guide leads a tour through the exhibition on male dancers in twentieth-century ballet."
      ],
      [
        "Обратите внимание на дуэты. В какой момент танцовщик, поддерживающий балерину, сам становится главным героем сцены?",
        "Watch for duets. When does the dancer supporting a ballerina become the protagonist of the scene?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-vertov",
    "venueId": "spb-theatre-museum",
    "category": "concert",
    "title": [
      "Человек с киноаппаратом · кинопоказ-концерт",
      "Man with a Movie Camera · Film in Concert"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://theatremuseum.ru/event/17122026-TM-kinopokaz",
    "description": [
      [
        "Немой фильм Дзиги Вертова 1929 года в 19:00 покажут под живую музыку Ивана Миронюка и Олега Пенькова.",
        "Dziga Vertov’s 1929 silent film screens at 19:00 with live music by Ivan Mironyuk and Oleg Penkov."
      ],
      [
        "Клавишные и электрогитара сопровождают монтаж городских сцен. Где музыкальный ритм расходится со сменой кадров?",
        "Keyboards and electric guitar accompany the montage of urban scenes. When does the rhythm diverge from the cuts?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-rex",
    "venueId": "spb-rimsky-korsakov",
    "category": "exhibition",
    "title": [
      "Рекс и все, все, все",
      "Rex and All His Friends"
    ],
    "from": "2025-07-02",
    "to": "2027-07-02",
    "url": "https://theatremuseum.ru/exposition/reks",
    "description": [
      [
        "Рассказчик на семейной выставке — пойнтер Рекс. От его имени звучат истории из жизни Римских-Корсаковых.",
        "Rex the pointer narrates this family show. Stories from the Rimsky-Korsakov household are told in his voice."
      ],
      [
        "Рассмотрите фотографии загородной жизни. Кого из домашних любимцев композитора вы сумеете узнать по рассказам?",
        "Study the photographs of life in the countryside. Which of the composer’s pets can you recognise from the stories?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://theatremuseum.ru/exposition"
  },
  {
    "id": "spb-rimsky-home",
    "venueId": "spb-rimsky-korsakov",
    "category": "tour",
    "title": [
      "По квартире Николая Римского-Корсакова",
      "Inside Nikolai Rimsky-Korsakov’s Apartment"
    ],
    "from": "2026-12-16",
    "to": "2026-12-16",
    "url": "https://theatremuseum.ru/event/mainexcursion-RK",
    "description": [
      [
        "Маршрут в 16:00 соединяет четыре мемориальные комнаты и экспозиционный зал. Здесь расскажут, как квартира стала музеем.",
        "The 16:00 tour links four preserved rooms and an exhibition gallery, tracing how the apartment became a museum."
      ],
      [
        "Разговор о семье композитора переходит к его преподаванию. Какие предметы могли пригодиться во время урока?",
        "The story moves from family life to the composer’s teaching. Which objects might have been used in a lesson?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-electricity",
    "venueId": "spb-dom-radio-nevsky",
    "category": "exhibition",
    "title": [
      "Электричество. Лаборатория экспериментального звука",
      "Electricity. Experimental Sound Laboratory"
    ],
    "from": "2026-11-14",
    "to": "2027-01-31",
    "url": "https://dom.radio/events/vystavka-elektrichestvo-laboratoriya-eksperimentalnogo-zvuka-2026-11-14/",
    "description": [
      [
        "На Невском, 62 датчики переводят электромагнитные колебания, вибрации и ультразвук в слышимые сигналы.",
        "At 62 Nevsky, sensors turn electromagnetic oscillations, vibrations and ultrasound into audible signals."
      ],
      [
        "Сравните два объекта. У какого звук меняется при движении человека, а какой реагирует на свет?",
        "Compare two objects. Which sound changes as a visitor moves, and which responds to light?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-electricity-tours",
    "venueId": "spb-dom-radio-nevsky",
    "category": "tour",
    "title": [
      "Вечерняя медиация на выставке «Электричество»",
      "Electricity · After-hours Guided Sessions"
    ],
    "from": "2026-11-15",
    "to": "2027-01-31",
    "url": "https://dom.radio/events/mediatsiya-po-vystavke-elektrichestvo-laboratoriya-2026-11-15/",
    "description": [
      [
        "На отдельных вечерних сеансах после закрытия выставки меньше шума. Даты сеансов уточняйте у Дома Радио.",
        "On selected evenings the exhibition reopens for quieter listening after hours. Check Dom Radio for individual sessions."
      ],
      [
        "Контактный микрофон даёт услышать пружины объекта «50 Гц», а электромагнитный датчик — сигнал в катушках Coiled.",
        "A contact microphone reveals the springs inside 50 Hz. An electromagnetic sensor picks up the signal in Coiled."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "bySchedule": true
  },
  {
    "id": "spb-karplus",
    "venueId": "spb-dom-radio-nevsky",
    "category": "workshop",
    "title": [
      "Электроника. Синтезатор Карплуса — Стронга",
      "Electronics. The Karplus–Strong Synthesizer"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://dom.radio/events/master-klass-nasti-bubik-elektronika-sintezator-karplusa-2026-12-19/",
    "description": [
      [
        "В 14:00 Настя Бубик проведёт мастерскую по сборке цифрового синтезатора в Лаборатории экспериментального звука.",
        "At 14:00 Nastya Bubik leads a digital synthesizer workshop at the Experimental Sound Laboratory."
      ],
      [
        "Сравните звук щипка струны и короткий удар. Что нужно изменить в синтезаторе, чтобы один превратился в другой?",
        "Compare a plucked string and a brief percussive hit. What would you change on the synthesizer to turn one into the other?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-dom-radio-restoration",
    "venueId": "spb-dom-radio-nevsky",
    "category": "lecture",
    "title": [
      "Мария Шапченко о реставрации Дома Радио",
      "Maria Shapchenko on Restoring Dom Radio"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://dom.radio/events/lektsiya-marii-shapchenko-restavratsiya-doma-radio-analiz-2026-12-22/",
    "description": [
      [
        "Архитектор расскажет о том, что открылось за два года реставрации здания на Итальянской, 27. Среди уже восстановленных деталей — исторические фонари.",
        "The architect discusses discoveries during two years of restoration at 27 Italyanskaya Street. The historic lanterns are among the details already restored."
      ],
      [
        "У этой истории два адреса. Саму лекцию проводят на Невском, 62, в 19:00.",
        "This story has two addresses. The lecture itself takes place at 62 Nevsky at 19:00."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-orkiko",
    "venueId": "spb-dom-radio-nevsky",
    "category": "performance",
    "title": [
      "ОРКиКО. Музыкально-поэтический перформанс",
      "ORKiKO. Music and Poetry"
    ],
    "from": "2026-12-25",
    "to": "2026-12-25",
    "url": "https://dom.radio/events/muzykalno-poeticheskiy-performans-orkiko-ispolniteli-dmitriy-2026-11-25/",
    "description": [
      [
        "Дмитрий Озерский, автор текстов «АукцЫона», выступит с Николаем Рубановым, Михаилом Коловским и другими музыкантами. Начало в 20:00.",
        "Auktyon lyricist Dmitry Ozersky joins Nikolay Rubanov, Mikhail Kolovsky and fellow musicians at 20:00."
      ],
      [
        "Вслушайтесь в партии саксофона и тубы. Какая из них продолжает интонацию прочитанной строки?",
        "Listen for the saxophone and tuba. Which picks up the inflection of the line just read aloud?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-smirnov",
    "venueId": "spb-dom-radio-nevsky",
    "category": "concert",
    "title": [
      "Музыкальные миры Дмитрия Смирнова",
      "The Musical Worlds of Dmitry Smirnov"
    ],
    "from": "2026-12-26",
    "to": "2026-12-26",
    "url": "https://dom.radio/events/khorovoy-kontsert-muzykalnye-miry-dmitriya-smirnova-2026-12-26/",
    "description": [
      [
        "В 20:00 Хоровая коллегия Санкт-Петербурга представит сочинения Смирнова на стихи Блока, Анненского и Мандельштама.",
        "At 20:00 the St Petersburg Choral Collegium presents Smirnov’s settings of poems by Blok, Annensky and Mandelstam."
      ],
      [
        "Илья Дель читает стихи Серебряного века. Сравните длину паузы у актёра и у хора.",
        "Ilya Del reads poetry of the Silver Age. Compare the length of a pause in speech and in choral singing."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-yul",
    "venueId": "spb-dom-radio-nevsky",
    "category": "performance",
    "title": [
      "ЮЛ · musicAeterna Dance",
      "YUL · musicAeterna Dance"
    ],
    "from": "2027-01-29",
    "to": "2027-01-29",
    "url": "https://musicaeterna.org/ru/visit/event/yul-spb-29-january/",
    "description": [
      [
        "Марсель и Мария Нуриевы из Казани поставили для musicAeterna Dance часовой спектакль. По-татарски «юл» означает «путь».",
        "Kazan choreographers Marsel and Maria Nuriev created an hour-long work for musicAeterna Dance. In Tatar, yul means a road or path."
      ],
      [
        "Начало в 19:00. На момент проверки организатор отметил билеты на этот показ как проданные.",
        "The performance starts at 19:00. The organiser listed this date as sold out when checked."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-zifergauz",
    "venueId": "spb-new-holland",
    "category": "exhibition",
    "title": [
      "Пока собирается мир",
      "While the World Comes Together"
    ],
    "from": "2026-10-29",
    "to": "2027-01-31",
    "url": "https://www.newhollandsp.ru/events/art/zifergauz-mir/",
    "description": [
      [
        "В «Цифергаузе» в Доме 12 куратор Христина Отс собрала работы из России, Сербии, Южной Кореи и Вьетнама.",
        "At Zifergauz in House 12, curator Khristina Ots brings together work from Russia, Serbia, South Korea and Vietnam."
      ],
      [
        "Сравните произведение из стекла с генеративной работой. Как меняется увиденное, когда движется зритель или работает алгоритм?",
        "Compare a glass piece with a generative work. What changes when the viewer moves or the algorithm runs?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-nightingale",
    "venueId": "spb-new-holland",
    "category": "concert",
    "title": [
      "Нежный соловей. Вечер французской музыки",
      "Gentle Nightingale. An Evening of French Music"
    ],
    "from": "2026-12-15",
    "to": "2026-12-15",
    "url": "https://www.newhollandsp.ru/events/concerts/baroque-music-2026/",
    "description": [
      [
        "В 20:00 в «Сообществе» прозвучит камерная музыка Франции XVII и XVIII веков. В программе — Куперен, де Визе и Марен Маре.",
        "At 20:00 Soobshchestvo hosts seventeenth- and eighteenth-century French chamber music by Couperin, de Visée and Marin Marais."
      ],
      [
        "Среди вокальных сочинений есть музыка Элизабет Жаке де ла Герр. Прислушайтесь к тому, как инструменты отвечают голосу.",
        "The vocal works include music by Élisabeth Jacquet de La Guerre. Listen for the instruments answering the voice."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-island-mail",
    "venueId": "spb-new-holland",
    "category": "date",
    "title": [
      "Новогодняя почта в Новой Голландии",
      "New Year Post at New Holland"
    ],
    "from": "2026-12-19",
    "to": "2027-01-10",
    "url": "https://www.newhollandsp.ru/events/new-year/new-year-mail-2026-2027/",
    "description": [
      [
        "Городские благотворительные организации собирают на острове подарки для своих подопечных. Адресатам их доставят волонтёры.",
        "Local charities collect gifts on the island. Volunteers deliver them to recipients."
      ],
      [
        "До встречи проверьте списки пожеланий на странице акции. Выберите вместе подарок из списка одного фонда.",
        "Check the wish lists on the project page before meeting. Choose a gift together from one charity’s list."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-love-sketches",
    "venueId": "spb-new-holland",
    "category": "performance",
    "title": [
      "Любить. Танцевальные эскизы и разговор с хореографами",
      "To Love. Dance Sketches and a Conversation with Choreographers"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://dom.radio/events/pokaz-laboratorii-sovremennogo-tantsa-lyubit-i-obsuzhdenie-s-2026-12-19/",
    "description": [
      [
        "После четырёх дней работы с танцовщиками Павел Глухов, Ольга Васильева и Антон Вдовиченко покажут эскизы.",
        "After four days working with dancers, Pavel Glukhov, Olga Vasilyeva and Anton Vdovichenko present their sketches."
      ],
      [
        "Финал лаборатории Дома Радио пройдёт в «Сообществе» на острове, наб. Адмиралтейского канала, 2И. Начало в 20:00, 18+.",
        "The Dom Radio laboratory closes at Soobshchestvo on the island, 2I Admiralty Canal Embankment. The event starts at 20:00, ages 18 and over."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-hold-breath",
    "venueId": "spb-sevcable-port",
    "category": "exhibition",
    "title": [
      "Задержите дыхание",
      "Hold Your Breath"
    ],
    "from": "2026-12-19",
    "to": "2027-02-28",
    "url": "https://sevcableport.ru/afisha/vystavka-zaderzhite-dyhanie/",
    "description": [
      [
        "7 сентября 1977 года наводнение затронуло территорию будущего Порта. На втором этаже Цеха выставка возвращается к этому дню.",
        "The flood of 7 September 1977 reached the site of today’s Port. An exhibition on the upper floor of Tsekh revisits that day."
      ],
      [
        "Отметка подъёма воды в 231 сантиметр делит зал на два мира. Посмотрите, какие работы оказались под воображаемой водой.",
        "A high-water mark of 231 centimetres splits the room into two worlds. Which works lie beneath the imaginary waterline?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-text",
    "venueId": "spb-sevcable-port",
    "category": "exhibition",
    "title": [
      "Текстоцентричность",
      "Text at the Centre"
    ],
    "from": "2026-10-23",
    "to": "2027-01-10",
    "url": "https://sevcableport.ru/afisha/vystavka-tekstoczentrichnost/",
    "description": [
      [
        "Авторы выставки прослеживают путь слова в русском искусстве от авангардных экспериментов к надписям на улице.",
        "The exhibition traces the written word in Russian art from avant-garde experiments to lettering in the street."
      ],
      [
        "Работы предоставили Стрит-арт хранение и частные коллекционеры. Найдите надпись, которую сначала воспринимаешь как рисунок.",
        "The works come from the Street Art Storage collection and private lenders. Look for an inscription you first see as a drawing."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-seaside-market",
    "venueId": "spb-sevcable-port",
    "category": "auction",
    "title": [
      "Маркет у Моря",
      "Market by the Sea"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://sevcableport.ru/afisha/market-u-morya-2/",
    "description": [
      [
        "В Цехе соберутся местные дизайнеры одежды, аксессуаров и предметов для дома. Маркет работает с 12:00 до 21:00.",
        "Local designers of clothing, accessories and homeware gather in Tsekh. The market runs from 12:00 to 21:00."
      ],
      [
        "Для взрослых и детей организаторы готовят мастерские. Спросите у мастера, какой материал он выбрал для своего предмета.",
        "Workshops are planned for adults and children. Ask a maker which material they chose for one object."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://sevcableport.ru/afisha/"
  },
  {
    "id": "spb-ceramania",
    "venueId": "spb-sevcable-port",
    "category": "auction",
    "title": [
      "Новогодняя Ceramania",
      "New Year Ceramania"
    ],
    "from": "2026-12-19",
    "to": "2026-12-20",
    "url": "https://sevcableport.ru/afisha/ceramania-3/",
    "description": [
      [
        "Фестиваль керамики ручной работы займёт пространство УКТ с 12:00 до 20:00. В эти же выходные в соседнем Цехе проходит дизайн-маркет.",
        "The handmade ceramics festival takes over UKT from 12:00 to 20:00. A design market runs in neighbouring Tsekh the same weekend."
      ],
      [
        "Выберите с друзьями по одному сосуду. Сравните форму края, следы рук и фактуру поверхности.",
        "Each choose a vessel. Compare the shape of the rim, the maker’s marks and the texture of the surface."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15",
    "dateUrl": "https://sevcableport.ru/afisha/"
  },
  {
    "id": "spb-petersburg-fair",
    "venueId": "spb-sevcable-port",
    "category": "auction",
    "title": [
      "Петербургская ярмарка",
      "St Petersburg Fair"
    ],
    "from": "2026-12-26",
    "to": "2027-01-10",
    "url": "https://sevcableport.ru/afisha/peterburgskaya-yarmarka-2/",
    "description": [
      [
        "В Цехе авторы сами показывают керамику, украшения, одежду и вещи для дома.",
        "In Tsekh, makers present their own ceramics, jewellery, clothing and homeware."
      ],
      [
        "Найдите похожий мотив в двух разных ремёслах. Спросите авторов, как материал влияет на рисунок.",
        "Find a similar motif in two different crafts. Ask the makers how their materials shape the design."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-currentzis-fifth",
    "venueId": "spb-philharmonia",
    "category": "concert",
    "title": [
      "Теодор Курентзис и musicAeterna. Пятая симфония Чайковского",
      "Teodor Currentzis and musicAeterna. Tchaikovsky’s Fifth Symphony"
    ],
    "from": "2027-01-15",
    "to": "2027-01-15",
    "url": "https://musicaeterna.org/ru/visit/event/teodor-kurentzis-i-musicaeterna-chajkovskij-simfoniya-5-shtraus-chetyre-poslednie-pesni-7/",
    "description": [
      [
        "В Большом зале в 20:00 оркестр musicAeterna сыграет Симфонию № 5 ми минор, соч. 64. Чайковский написал её в 1888 году.",
        "At 20:00 musicAeterna plays the Symphony No. 5 in E minor, Op. 64, in the Grand Hall. Tchaikovsky wrote it in 1888."
      ],
      [
        "Третья часть — вальс. Прислушайтесь к переходу от его танцевального ритма к торжественному началу финала.",
        "The third movement is a waltz. Listen for the change from its dance rhythm to the stately opening of the finale."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-fokine",
    "venueId": "spb-mariinsky",
    "category": "performance",
    "title": [
      "Балеты Фокина. К юбилеям Анны Павловой и Льва Бакста",
      "Fokine Ballets Honouring Anna Pavlova and Léon Bakst"
    ],
    "from": "2026-02-15",
    "to": "2026-02-15",
    "url": "https://spbcult.ru/news/anonsy/yubilei-so-dnya-rozhdeniya-anny-pavlovoy-i-lva-baksta-otmetyat-v-mariinke-/",
    "description": [
      [
        "На исторической сцене объединили «Жар-птицу», «Видение розы», «Лебедя» и «Шехеразаду» в хореографии Михаила Фокина.",
        "The historic stage brought together Fokine’s The Firebird, Le Spectre de la rose, The Swan and Schéhérazade."
      ],
      [
        "Программу посвятили 145-летию со дня рождения балерины и 160-летию со дня рождения художника. Какие детали спектакля принадлежат сценографу?",
        "The programme marked 145 years since the ballerina’s birth and 160 since the designer’s. Which details of a production belong to its designer?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-nutcracker-jacobson",
    "venueId": "spb-mariinsky",
    "category": "performance",
    "title": [
      "Щелкунчик · Театр балета имени Якобсона",
      "The Nutcracker · Jacobson Ballet Theatre"
    ],
    "from": "2026-12-23",
    "to": "2026-12-25",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "На исторической сцене Театр имени Якобсона показывает хореографию Василия Вайнонена в редакции Николая Цискаридзе.",
        "The Jacobson Ballet brings Nikolai Tsiskaridze’s revision of Vasily Vainonen’s choreography to the historic stage."
      ],
      [
        "У этой версии свой художник — Пётр Окунев. В афише на 23, 24 и 25 декабря указаны дневные показы.",
        "Pyotr Okunev designed this version. The schedule lists matinees on 23, 24 and 25 December."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-nutcracker-vainonen",
    "venueId": "spb-mariinsky",
    "category": "performance",
    "title": [
      "Щелкунчик · постановка Василия Вайнонена",
      "The Nutcracker · Vasily Vainonen’s Production"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "20 декабря в 19:00 на исторической сцене начинается декабрьская серия показов классической постановки Вайнонена.",
        "The December run of Vainonen’s classic production on the historic stage begins on 20 December at 19:00."
      ],
      [
        "Декорации создал Симон Вирсаладзе. Сверьте фамилию художника перед покупкой билета — в городе идут разные версии балета.",
        "Simon Virsaladze designed the sets. Check the designer’s name before booking as several versions are playing in the city."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-christmas-eve",
    "venueId": "spb-mariinsky",
    "category": "performance",
    "title": [
      "Ночь перед Рождеством",
      "Christmas Eve"
    ],
    "from": "2026-12-17",
    "to": "2026-12-17",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "На 17 декабря в афише исторической сцены стоит опера Николая Римского-Корсакова. Начало в 19:00.",
        "The historic stage lists Nikolai Rimsky-Korsakov’s opera for 17 December at 19:00."
      ],
      [
        "Вспомните начало повести Гоголя. Какой тембр оркестра вы выбрали бы для описания зимней ночи?",
        "Recall the opening of Gogol’s story. Which orchestral colour would you choose to describe a winter night?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-rossini-cinderella",
    "venueId": "spb-mariinsky",
    "category": "performance",
    "title": [
      "Золушка · Россини",
      "La Cenerentola · Rossini"
    ],
    "from": "2026-12-19",
    "to": "2026-12-19",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "На исторической сцене 19 декабря ставят оперу Джоаккино Россини по знакомой сказке. В программе два показа, в 13:00 и 19:00.",
        "On 19 December the historic stage presents Gioachino Rossini’s opera based on the familiar tale. Performances begin at 13:00 and 19:00."
      ],
      [
        "Выберите сцену, где поют сразу несколько героев. Удаётся ли следить за каждым голосом отдельно?",
        "Choose a scene with several characters singing together. Can you follow each voice separately?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-nutcracker-shemyakin",
    "venueId": "spb-mariinsky-2",
    "category": "performance",
    "title": [
      "Щелкунчик · версия Михаила Шемякина",
      "The Nutcracker · Mikhail Shemyakin’s Version"
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "На Новой сцене 18 декабря в 19:00 начинается серия показов «Щелкунчика» Михаила Шемякина. Хореограф — Кирилл Симонов.",
        "The New Stage opens its run of Mikhail Shemyakin’s Nutcracker on 18 December at 19:00. Kirill Simonov is the choreographer."
      ],
      [
        "Городская афиша связывает эту версию с фантастикой сказки Гофмана. Какие детали делают мир игрушек тревожным?",
        "The city programme connects this version to the fantasy of Hoffmann’s tale. Which details make the world of toys unsettling?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-fledermaus",
    "venueId": "spb-mariinsky-2",
    "category": "performance",
    "title": [
      "Летучая мышь",
      "Die Fledermaus"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "В предпоследний день года Новая сцена принимает оперетту Иоганна Штрауса. Показы начнутся в 13:00 и 19:00.",
        "On the penultimate day of the year the New Stage hosts Johann Strauss’s operetta. The two performances start at 13:00 and 19:00."
      ],
      [
        "Прислушайтесь к вальсу. Где танцевальный ритм сначала появляется в оркестре, а затем переходит в пение?",
        "Listen for the waltz. Where does a dance rhythm pass from the orchestra into the singing?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-magic-flute-mariinsky",
    "venueId": "spb-mariinsky-2",
    "category": "performance",
    "title": [
      "Волшебная флейта · Новая сцена",
      "The Magic Flute · New Stage"
    ],
    "from": "2026-12-31",
    "to": "2026-12-31",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "Два новогодних показа оперы Моцарта в Мариинском-2 назначены на 13:00 и 18:00.",
        "Mariinsky II lists two New Year’s Eve performances of Mozart’s opera at 13:00 and 18:00."
      ],
      [
        "Сравните афиши Михайловского и Мариинского театров. Название одно, а адрес и день спектакля разные.",
        "Compare the Mikhailovsky and Mariinsky programmes. The same title appears at different addresses on different days."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-bach-christmas",
    "venueId": "spb-mariinsky-concert",
    "category": "concert",
    "title": [
      "Бах. Рождественская оратория",
      "Bach. Christmas Oratorio"
    ],
    "from": "2026-12-25",
    "to": "2026-12-25",
    "url": "https://spbcult.ru/news/anonsy/zolushka-shchelkunchiki-i-letuchaya-mysh-sozdadut-novogodnee-nastroenie-v-mariinskom/",
    "description": [
      [
        "25 декабря в 19:00 в программе Концертного зала — «Рождественская оратория» Иоганна Себастьяна Баха.",
        "The Concert Hall lists Johann Sebastian Bach’s Christmas Oratorio on 25 December at 19:00."
      ],
      [
        "При встрече ориентируйтесь на вход со стороны улицы Декабристов, 37. У Концертного зала отдельный адрес.",
        "For a meeting point, use the entrance at 37 Dekabristov Street. The Concert Hall has its own address."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-paperno",
    "venueId": "spb-brodsky",
    "category": "exhibition",
    "title": [
      "Александра Паперно. Доверяй только твоей тревоге",
      "Alexandra Paperno. Trust Only Your Anxiety"
    ],
    "from": "2026-10-23",
    "to": "2027-01-23",
    "url": "https://brodsky.online/events/vystavka-doveryay-tolko-tvoey-trevoge-aleksandra-paperno/",
    "description": [
      [
        "Выставка в музее Бродского посвящена писателю Риду Грачёву. Название художница взяла из его эссе середины 1970-х годов.",
        "The Brodsky Museum exhibition is dedicated to writer Rid Grachyov. Paperno borrowed the title from his essay of the mid-1970s."
      ],
      [
        "Для осмотра мемориальной квартиры целиком музей рекомендует отдельную обзорную экскурсию. Билет на временную выставку даёт другой маршрут.",
        "For a full visit to the memorial apartment the museum recommends a separate guided tour. The temporary exhibition ticket follows a different route."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-brodsky-parents",
    "venueId": "spb-brodsky",
    "category": "tour",
    "title": [
      "Михаил Кельмович. Иосиф Бродский и его родители",
      "Mikhail Kelmovich. Joseph Brodsky and His Parents"
    ],
    "from": "2026-12-30",
    "to": "2026-12-30",
    "url": "https://brodsky.online/events/avtorskaya-lektsiya-ekskursiya-mikhaila-kelmovicha-iosif-brodskiy-i-ego-roditeli-30.12/",
    "description": [
      [
        "Писатель Михаил Кельмович, родственник Бродского, проведёт в 18:00 лекцию-экскурсию о жизни семьи в Ленинграде.",
        "Writer Mikhail Kelmovich, a relative of Brodsky’s, leads an 18:00 lecture tour on family life in Leningrad."
      ],
      [
        "Архивные фотографии позволяют сопоставить рассказ с устройством комнаты. Найдите одну вещь, о которой снимок говорит больше, чем воспоминание.",
        "Archival photographs let you compare the account with the layout of the room. Find an object that a photograph reveals more clearly than a memory."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-kotelnikov",
    "venueId": "spb-brodsky",
    "category": "lecture",
    "title": [
      "Олег Котельников. От филологической школы до утюгона",
      "Oleg Kotelnikov. From the Philological School to the Utyugon"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://brodsky.online/events/razgovor-s-olegom-kotelnikovym-performansy-ot-filologicheskoy-shkoly-do-utyugona/",
    "description": [
      [
        "Один из основателей «Новых художников» в 19:00 расскажет о перформансах ленинградского андеграунда.",
        "A co-founder of the New Artists discusses performance in the Leningrad underground at 19:00."
      ],
      [
        "В 1983 году Тимур Новиков и Иван Сотников представили самодельный инструмент «Утюгон». Как музыкальный опыт становится художественной акцией?",
        "In 1983 Timur Novikov and Ivan Sotnikov presented a homemade instrument called the Utyugon. When does a musical experiment become performance art?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-rooms-text",
    "venueId": "spb-brodsky",
    "category": "lecture",
    "title": [
      "Ольга Сейфетдинова. Полторы комнаты — текст и контекст",
      "Olga Seyfetdinova. In a Room and a Half in Context"
    ],
    "from": "2026-12-18",
    "to": "2026-12-18",
    "url": "https://brodsky.online/events/lektsiya-khranitelya-muzeya-olgi-seyfetdinovoy-poltory-komnaty-tekst-i-kontekst/",
    "description": [
      [
        "В 19:00 хранитель музея расскажет, как Бродский писал и публиковал эссе о родителях и доме.",
        "At 19:00 the museum curator traces how Brodsky wrote and published his essay about his parents and their home."
      ],
      [
        "Сопоставьте перечень вещей в тексте с тем, что видите в квартире. Какая часть комнаты сохранилась только в памяти?",
        "Compare the objects listed in the text with what you see in the apartment. Which part of the room survives only in memory?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-aronzon",
    "venueId": "spb-brodsky",
    "category": "lecture",
    "title": [
      "Вслух читая Аронзона…",
      "Reading Aronzon Aloud"
    ],
    "from": "2026-12-22",
    "to": "2026-12-22",
    "url": "https://brodsky.online/events/prezentatsiya-sbornika-vslukh-chitaya-aronzona-/",
    "description": [
      [
        "В 19:00 авторы и составители представят сборник по материалам первых Аронзоновских чтений, прошедших 21 марта 2026 года.",
        "At 19:00 the contributors and editors present a book drawn from the first Aronzon Readings, held on 21 March 2026."
      ],
      [
        "Начните с одного стихотворения Леонида Аронзона. Как меняется его ритм, если прочитать текст вслух друг другу?",
        "Start with one poem by Leonid Aronzon. How does its rhythm change when you read it aloud to one another?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-museum-archaeology",
    "venueId": "spb-brodsky",
    "category": "workshop",
    "title": [
      "Работают ли археологи в музее?",
      "Do Archaeologists Work in Museums?"
    ],
    "from": "2026-12-20",
    "to": "2026-12-20",
    "url": "https://brodsky.online/events/rabotayut-li-arkheologi-v-muzee-master-klass-dlya-detey-8-12-let/",
    "description": [
      [
        "Реставраторы нашли под полом дома вещи прежних жильцов. В мастерской дети 8–12 лет попробуют определить, для чего они служили.",
        "Restorers found objects under the floorboards. Children aged 8–12 try to work out how former residents used them."
      ],
      [
        "Историю находки участники зарисуют в виде комикса. Занятие проходит без родителей.",
        "The children draw the story of a find as a comic to take home. Parents do not attend the session."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-museum-kinds",
    "venueId": "spb-brodsky",
    "category": "tour",
    "title": [
      "Какие бывают музеи?",
      "What Kinds of Museums Are There?"
    ],
    "from": "2026-12-26",
    "to": "2026-12-26",
    "url": "https://brodsky.online/events/kakie-byvayut-muzei-ekskursiya-progulka-dlya-detey-8-12-let/",
    "description": [
      [
        "На часовой прогулке по музею дети 8–12 лет составят портрет поэта, опираясь только на обстановку комнаты.",
        "In an hour-long museum walk, children aged 8–12 build a portrait of the poet using only the contents of his room."
      ],
      [
        "Когда обычная вещь становится экспонатом? Участники обсудят это с экскурсоводом. Занятие проходит без родителей.",
        "When does an everyday object become an exhibit? Children discuss the question with their guide. Parents do not attend the session."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-grass",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Вадим Михайлов. Быльём поросло",
      "Vadim Mikhailov. Overgrown"
    ],
    "from": "2026-11-27",
    "to": "2027-01-17",
    "url": "https://mythgallery.art/exibitions/vadim-mixajlov.-byilyom-poroslo",
    "description": [
      [
        "Вадим Михайлов выцарапывает образы, в которых всплывают летние каникулы в уральском посёлке и большой дом бабушки и дедушки.",
        "Vadim Mikhailov scratches out images that recall childhood summers in a village in the Urals and his grandparents’ large house."
      ],
      [
        "Отыщите место, где след инструмента превращается в узнаваемый предмет. Что вы заметили первым?",
        "Look for the point where a tool mark turns into a recognisable object. What did you notice first?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-chernysheva",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Ольга Чернышева. Представление",
      "Olga Chernysheva. The Performance"
    ],
    "from": "2026-09-11",
    "to": "2026-11-21",
    "url": "https://mythgallery.art/exibitions/olga-chernyisheva.-predstavlenie",
    "description": [
      [
        "В одном зале художница показала зрителей, в другом — тех, кто выступает на сцене.",
        "One room showed the audience and the other the people performing on stage."
      ],
      [
        "Сравните фотографии двух залов. Где выразительнее групповой жест — у исполнителей или у публики?",
        "Compare photographs of the two rooms. Whose collective gesture is more expressive, the performers’ or the audience’s?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-focus-performance",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Фокус. Перформанс",
      "Focus. Performance"
    ],
    "from": "2026-05-29",
    "to": "2026-07-26",
    "url": "https://mythgallery.art/exibitions/fokus-performans",
    "description": [
      [
        "Куратор Анна Заведий собрала работы Елены Ковылиной, Леры Лернер, Евгения Гаврилова и других авторов.",
        "Curator Anna Zavediy brought together works by Elena Kovylina, Lera Lerner, Evgeny Gavrilov and other artists."
      ],
      [
        "Как показать действие после его окончания? Выберите одну фотографию и перечислите, чего она не сообщает о времени и звуке.",
        "How can an action be shown after it ends? Choose a photograph and list what it cannot tell you about duration and sound."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-red-flags",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Михаил Першко. Красные флажки",
      "Mikhail Pershko. Red Flags"
    ],
    "from": "2026-03-05",
    "to": "2026-05-10",
    "url": "https://mythgallery.art/exibitions/krasnyie-flazhki",
    "description": [
      [
        "Чёрно-белый ритм объектов ведёт зрителя в глубину пространственной композиции Михаила Першко.",
        "A black-and-white rhythm leads visitors deeper into Mikhail Pershko’s spatial composition."
      ],
      [
        "Куратор Кирилл Спассков сравнивает этот путь с течением жизни. От какого предмета вы бы отсчитывали детство?",
        "Curator Kirill Spasskov compares the route to the course of a life. Which object would you choose to mark childhood?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-sleepless",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Егор Федоричев. Утро неспящих",
      "Egor Fedorichev. Morning of the Sleepless"
    ],
    "from": "2025-12-13",
    "to": "2026-02-27",
    "url": "https://mythgallery.art/exibitions/utro-nespyashhix",
    "description": [
      [
        "В живописной инсталляции Егора Федоричева основой для краски служит ветошь для мытья полов.",
        "Egor Fedorichev uses floor cloths as the support for paint in his installation."
      ],
      [
        "Найдите край ткани. Как он влияет на границу между изображением и стеной галереи?",
        "Find an edge of fabric. How does it change the boundary between the image and the gallery wall?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-focus-photo",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Focus. Фотография",
      "Focus. Photography"
    ],
    "from": "2025-10-18",
    "to": "2025-12-04",
    "url": "https://mythgallery.art/exibitions/focus-fotografiya",
    "description": [
      [
        "После проектов о графике и коллекционерах галерея посвятила ежегодную выставку фотографии. В ней участвовали восемь авторов.",
        "After editions on graphic art and collecting, the gallery devoted its annual exhibition to eight photographers."
      ],
      [
        "Сопоставьте работы Александра Гронского и Дмитрия Маркова. На каком расстоянии от своих героев остаётся каждый фотограф?",
        "Compare Alexander Gronsky and Dmitry Markov. How much distance does each photographer keep from his subjects?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-not-love",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Не любовь",
      "Not Love"
    ],
    "from": "2025-09-04",
    "to": "2025-10-12",
    "url": "https://mythgallery.art/exibitions/ne-lyubov",
    "description": [
      [
        "Кирилл Спассков построил выставку как пять сцен из жизни пяти художниц. Первую сцену создала Даша Чичак.",
        "Kirill Spasskov structured the exhibition as five scenes from the lives of five women artists. Dasha Chichak created the first."
      ],
      [
        "Пройдите по фотографиям в обратном порядке. Какая связь между сценами при этом обнаруживается?",
        "Read the installation photographs backwards. What connections emerge between scenes?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-feather",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Ульяна Подкорытова и Неха Лавингиа. Если нашёл перо",
      "Ulyana Podkorytova and Neha Lavingia. If You Find a Feather"
    ],
    "from": "2025-05-23",
    "to": "2025-08-23",
    "url": "https://mythgallery.art/exibitions/ulyana-podkoryitova-nexa-lavingia",
    "description": [
      [
        "Выставка соединила графику и скульптуру Ульяны Подкорытовой с акварелями Нехи Лавингии.",
        "The exhibition paired Ulyana Podkorytova’s drawings and sculpture with watercolours by Neha Lavingia."
      ],
      [
        "Обеих художниц интересуют память и ритуал. В какой работе повторяющееся движение руки особенно заметно?",
        "Both artists explore memory and ritual. Where is the repeated motion of a hand most visible?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-paradise",
    "venueId": "spb-myth-gallery",
    "category": "exhibition",
    "title": [
      "Катя Исаева. Политика рая",
      "Katya Isaeva. The Politics of Paradise"
    ],
    "from": "2025-03-28",
    "to": "2025-05-15",
    "url": "https://mythgallery.art/exibitions/katya-isaeva.-politika-raya",
    "description": [
      [
        "В тексте о проекте Кати Исаевой куратор Анна Журба ставит рядом Средневековье и эпоху Просвещения.",
        "In her essay on Katya Isaeva’s project, curator Anna Zhurba brings the Middle Ages and the Enlightenment together."
      ],
      [
        "Посмотрите на работу как на исторический документ. Какая деталь позволяет назвать эпоху, а какая мешает датировке?",
        "Read a work as a historical document. Which detail points to an era, and which makes dating difficult?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-ozymandias",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Александра Гарт. Озимандия",
      "Alexandra Gart. Ozymandias"
    ],
    "from": "2026-11-27",
    "to": "2027-01-17",
    "url": "https://www.annanova-gallery.ru/exhibitions/162/overview/",
    "description": [
      [
        "Псевдоантичные колонны упираются в потолок первого этажа галереи. Выше появляется огромный аттик с фрагментами конных статуй.",
        "Columns in mock antique style reach the ground-floor ceiling. Upstairs a monumental attic rises with fragments of equestrian statues."
      ],
      [
        "Посмотрите на сооружение с обоих этажей. Как художница заставляет мысленно соединить две его части?",
        "See the structure from both floors. How does the artist lead you to join the halves in your mind?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-imaginary-country",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Дима Филиппов. В воображаемой стране",
      "Dima Filippov. In an Imaginary Country"
    ],
    "from": "2026-10-09",
    "to": "2026-11-15",
    "url": "https://www.annanova-gallery.ru/exhibitions/161-in-imaginary-country-dima-filippov/overview/",
    "description": [
      [
        "Филиппов расщепляет солнечный свет оптическими инструментами. В галерее встретились фотографии, световые объекты, графика и видео.",
        "Filippov splits sunlight using optical instruments. The gallery brought together photographs, light objects, drawings and video."
      ],
      [
        "Отыщите на снимках линии горизонта. Сколько их в одном изображении?",
        "Look for horizon lines in the photographs. How many can a single image hold?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-filippov-talk",
    "venueId": "spb-anna-nova",
    "category": "lecture",
    "title": [
      "Дима Филиппов о создании выставки «В воображаемой стране»",
      "Dima Filippov on Making In an Imaginary Country"
    ],
    "from": "2026-11-07",
    "to": "2026-11-07",
    "url": "https://www.annanova-gallery.ru/news/283-public-talk-7-anna-nova/",
    "description": [
      [
        "Для встречи на третьем этаже галереи художник отобрал фрагменты, которые не вошли в выставку.",
        "For a meeting on the gallery’s third floor, the artist selected fragments left out of the exhibition."
      ],
      [
        "Сопоставьте анонс разговора и фотографии залов. Что из обсуждавшегося можно уверенно назвать экспонатом?",
        "Compare the talk announcement with the installation photographs. Which of the works discussed can you confidently call exhibits?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-uncertainty",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Марья Дмитриева и Елена Немкова. Пик Неопределённости",
      "Marya Dmitrieva and Elena Nemkova. Peak of Uncertainty"
    ],
    "from": "2026-06-19",
    "to": "2026-09-27",
    "url": "https://www.annanova-gallery.ru/exhibitions/160/overview/",
    "description": [
      [
        "Первый совместный проект Дмитриевой и Немковой объединил живопись, скульптуру, керамику и видео.",
        "Dmitrieva and Nemkova’s first joint project combined painting, sculpture, ceramics and video."
      ],
      [
        "Поищите органические формы в работах обеих художниц. Как различаются нарисованная линия и соединение минерала с металлом?",
        "Look for organic forms in both artists’ work. How does a drawn line compare to a seam between mineral and metal?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-installation-care",
    "venueId": "spb-anna-nova",
    "category": "lecture",
    "title": [
      "Дарья Ткачёва. Как создают, смотрят и хранят инсталляции",
      "Darya Tkachyova. Making, Viewing and Preserving Installations"
    ],
    "from": "2026-06-27",
    "to": "2026-06-27",
    "url": "https://www.annanova-gallery.ru/news/262-27-anna/",
    "description": [
      [
        "На выставке «Пик Неопределённости» куратор Дарья Ткачёва посвятила лекцию пространству в искусстве.",
        "At Peak of Uncertainty, curator Darya Tkachyova devoted a lecture to space in visual art."
      ],
      [
        "Представьте, что работу нужно собрать в другом зале. Что придётся записать помимо размеров отдельных частей?",
        "Imagine installing the work in another room. What would you need to record beyond the dimensions of the parts?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-second-skin",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Илья Федотов-Фёдоров. Вторая кожа",
      "Ilya Fedotov-Fedorov. Second Skin"
    ],
    "from": "2026-04-10",
    "to": "2026-06-07",
    "url": "https://www.annanova-gallery.ru/exhibitions/157/overview/",
    "description": [
      [
        "Для выставки отобрали скульптуру и живопись, созданные за два года в Нью-Йорке. Художник связывает их с детскими воспоминаниями о больницах.",
        "The show drew on two years of sculpture and painting made in New York. The artist connects them to childhood memories of hospitals."
      ],
      [
        "Присмотритесь к ткани. Где она напоминает кожу, а где заметнее машинное плетение?",
        "Study the fabric. Where does it resemble skin, and where is the mechanical weave more apparent?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-oblivion",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Иван Новиков. Плоды забвения",
      "Ivan Novikov. Fruits of Oblivion"
    ],
    "from": "2026-01-31",
    "to": "2026-03-29",
    "url": "https://www.annanova-gallery.ru/exhibitions/156/overview/",
    "description": [
      [
        "На первой персональной выставке Новикова в Петербурге куратор Александра Урбановская собрала живопись и инсталляцию.",
        "Curator Alexandra Urbanovskaya brought together painting and installation for Novikov’s first solo show in St Petersburg."
      ],
      [
        "Картины кажутся синими монохромами. Сколько оттенков удастся различить, если задержаться у одной работы?",
        "The paintings appear to be blue monochromes. How many shades emerge if you stay with one work?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-mist",
    "venueId": "spb-anna-nova",
    "category": "exhibition",
    "title": [
      "Евгений Гранильщиков. MIST",
      "Evgeny Granilshchikov. MIST"
    ],
    "from": "2025-11-07",
    "to": "2026-01-18",
    "url": "https://www.annanova-gallery.ru/exhibitions/155-mist/overview/",
    "description": [
      [
        "Куратор Виктор Мизиано представил первую петербургскую персональную выставку Гранильщикова. В неё вошли фотографии, графика, видео и инсталляции.",
        "Curator Viktor Misiano presented Granilshchikov’s first solo show in St Petersburg, spanning photography, works on paper, video and installations."
      ],
      [
        "Ключ к названию — туман. Выберите два изображения и сравните, как в каждом из них исчезают очертания предметов.",
        "Mist is the key to the title. Pick two images and compare the way outlines fade in each."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "spb-anna-nova-twenty",
    "venueId": "spb-anna-nova",
    "category": "performance",
    "title": [
      "Современное искусство полюбила я",
      "I Fell in Love with Contemporary Art"
    ],
    "from": "2025-10-18",
    "to": "2025-10-19",
    "url": "https://www.annanova-gallery.ru/exhibitions/154/overview/",
    "description": [
      [
        "Двадцатилетие галереи Anna Nova отметили двухдневным хеппенингом группы NONSNS.",
        "Anna Nova marked its twentieth anniversary with a two-day happening by NONSNS."
      ],
      [
        "Участникам предлагали самим признаться в любви к современному искусству. Какой работой вы объяснили бы своё признание?",
        "Visitors were invited to declare their love for contemporary art. Which work would explain your declaration?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "tretyakov-bakst-2026",
    "venueId": "msk-tretyakov-engineering",
    "category": "exhibition",
    "title": [
      "Лев Бакст",
      "Léon Bakst"
    ],
    "to": "2027-04-18",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/vystavka-lev-bakst/",
    "checked": "2026-12-15",
    "workIds": [
      "ru-bakst-gritsenko-costume"
    ],
    "description": [
      [
        "В Инженерном корпусе портреты Льва Бакста соседствуют с театральными эскизами, рисунками для тканей и проектами интерьеров. Выставка к 160-летию художника занимает второй и третий этажи.",
        "The Engineering Building pairs portraits by Léon Bakst with stage designs, textile patterns and plans for interiors. The show marks 160 years since his birth and spans floors two and three."
      ],
      [
        "Найдите в галерее выставки два изображения Любови Гриценко. На портрете она в белом у балюстрады. На эскизе костюма светлый воротник тянется от шляпы почти до подола.",
        "Look for the two images of Lyubov Gritsenko on the exhibition page. In the portrait she wears white at a balustrade. In the costume design a pale collar reaches from her hat almost to the hem."
      ]
    ],
    "from": "2026-11-10"
  },
  {
    "id": "tretyakov-icon-symbolism-2026",
    "venueId": "msk-tretyakov-kadashi",
    "category": "exhibition",
    "title": [
      "Стили и направления. От иконы до символизма",
      "Styles and Movements. From Icons to Symbolism"
    ],
    "to": "2027-05-16",
    "url": "https://www.tretyakovgallery.ru/exhibitions/o/stili-i-napravleniya-ot-ikony-do-simvolizma/",
    "checked": "2026-12-15",
    "workIds": [
      "ru-repin-unexpected-return",
      "ru-kandinsky-improvisation-seven",
      "ru-somov-lady-by-pond",
      "ru-tropinin-lacemaker",
      "ru-ivanov-branch",
      "ru-lebedev-ariccia-rome"
    ],
    "description": [
      [
        "На первом этаже корпуса на Кадашёвской набережной маршрут начинается с мелкой пластики XI века и икон. У проекта есть продолжение на Крымском Валу, посвящённое авангарду и цифровому искусству.",
        "The route on level one at Kadashevskaya Embankment opens with small sculptures from the 11th century and icons. A second exhibition at Krymsky Val takes up the story with the avant-garde and digital art."
      ],
      [
        "Сравните, как Иванов и Лебедев обрамляют пейзаж деревом. В «Ветке» листья пересекают горизонт, а в «Аричче близ Рима» крона дуба открывает вид на дальние постройки.",
        "Compare the way Ivanov and Lebedev frame a landscape with a tree. The leaves in Branch cross the horizon. In Ariccia near Rome, the oak canopy opens onto distant buildings."
      ]
    ],
    "from": "2026-11-18"
  },
  {
    "id": "rm-golovin-2013",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Александр Головин. 1863–1930",
      "Alexander Golovin, 1863–1930"
    ],
    "from": "2013-06-20",
    "to": "2013-09-04",
    "url": "https://rusmuseum.ru/exhibitions/archive/alexander-golovin-1863-1930/",
    "description": [
      [
        "В корпусе Бенуа эскизы к операм, балетам и драмам Головина соседствовали с портретами. Среди моделей был Владимир Канкрин, служивший в Конторе императорских театров.",
        "Golovin’s designs for opera, ballet and drama shared the Benois Wing with his portraits. One of his sitters, Vladimir Kankrin, worked at the Imperial Theatres Office."
      ],
      [
        "Архив позволяет сравнить форматы. Для «Леса» из второго действия «Дон-Жуана» художник выбрал вытянутый холст, а для Канкрина — квадрат со стороной 89 см.",
        "The archive shows how Golovin chose a format. The Forest in Act II of Don Juan fills a wide canvas, while Kankrin appears in a square measuring 89 cm on each side."
      ]
    ],
    "workIds": [
      "ru-golovin-kankrin",
      "ru-golovin-spanish-peasant"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-roerich-2014",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Николай Рерих. 1874–1947",
      "Nicholas Roerich, 1874–1947"
    ],
    "from": "2014-04-09",
    "to": "2014-07-14",
    "url": "https://rusmuseum.ru/exhibitions/archive/nicholas-roerich-1874-1947/",
    "description": [
      [
        "Выставку к 140-летию Рериха можно читать как историю путешествий. Среди пейзажей появились Днепр, Ладак и Гималаи.",
        "The exhibition marking 140 years since Roerich’s birth reads like a travelogue. The Dnieper, Ladakh and the Himalayas all appear in its landscapes."
      ],
      [
        "Особого места потребовал «Садко» из «Богатырского фриза». Ширина панно для столовой петербургского особняка Бажанова достигает семи метров.",
        "Sadko, from the Frieze of Heroes, required a space of its own. The panel for the dining room of the Bazhanov mansion in Saint Petersburg spans seven metres."
      ]
    ],
    "workIds": [
      "ru-roerich-sadko",
      "ru-roerich-dnieper"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-korovin-2011",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Константин Коровин. 1861–1939",
      "Konstantin Korovin, 1861–1939"
    ],
    "from": "2011-08-10",
    "to": "2011-11-08",
    "url": "https://rusmuseum.ru/exhibitions/archive/konstantin-korovin-1861-1939/",
    "description": [
      [
        "Для афиши ретроспективы музей выбрал Шаляпина. В 1911 году Коровин написал певца в Виши, где друзья обсуждали будущую постановку «Хованщины».",
        "The museum chose Chaliapin for its retrospective announcement. Korovin painted him in Vichy in 1911, while the friends were discussing a production of Khovanshchina."
      ],
      [
        "Певица Татьяна Любатович тоже позировала художнику. Сравните два портрета по подписям музея. Вертикальный холст Любатович более чем вдвое выше портрета Шаляпина.",
        "The singer Tatiana Lyubatovich also sat for Korovin. Compare the two labels. Her upright portrait is more than twice the height of Chaliapin’s."
      ]
    ],
    "workIds": [
      "ru-korovin-chaliapin"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-vrubel-2006",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Михаил Врубель",
      "Mikhail Vrubel"
    ],
    "from": "2006-12-07",
    "to": "2007-05-10",
    "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel/",
    "description": [
      [
        "Выставка к 150-летию Врубеля объединила живопись, графику и керамику. Для неё заново собрали камин «Вольга и Микула» из 130 фрагментов.",
        "The exhibition marking 150 years since Vrubel’s birth combined paintings, drawings and ceramics. Conservators reassembled the Volga and Mikula fireplace from 130 pieces."
      ],
      [
        "В музейной подборке «Гамлет и Офелия» и «Тридцать три богатыря» дают повод сравнить два литературных сюжета. Как меняется масштаб фигур, когда вертикальный холст сменяется горизонтальным?",
        "Hamlet and Ophelia and The Thirty-Three Bogatyrs offer two literary subjects for comparison. How does the scale of the figures change from a vertical canvas to a horizontal one?"
      ]
    ],
    "workIds": [
      "ru-vrubel-hamlet",
      "ru-vrubel-bogatyrs"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-vrubel-2022",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Михаил Врубель. К 165-летию со дня рождения",
      "Mikhail Vrubel. The 165th Anniversary of His Birth"
    ],
    "from": "2022-06-03",
    "to": "2022-11-14",
    "url": "https://rusmuseum.ru/exhibitions/archive/mikhail-vrubel-k-165-letiyu-so-dnya-rozhdeniya/",
    "description": [
      [
        "Русский музей и Третьяковская галерея собрали вместе с частными владельцами из двух столиц более 220 произведений Врубеля.",
        "The Russian Museum and the Tretyakov Gallery joined private lenders in Moscow and Saint Petersburg to bring together over 220 works by Vrubel."
      ],
      [
        "Панно «Венеция» выше трёх метров. В «Шестикрылом Серафиме» фигура ангела заполняет почти квадратное поле. Обе работы можно сопоставить в архиве выставки.",
        "The Venice panel stands over three metres tall. In The Six-Winged Seraph, the angel fills an almost square field. The archive lets you compare both works."
      ]
    ],
    "workIds": [
      "ru-vrubel-seraph",
      "ru-vrubel-venice"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-bakst-2016",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Лев Бакст. 1866–1924",
      "Léon Bakst, 1866–1924"
    ],
    "from": "2016-02-24",
    "to": "2016-05-09",
    "url": "https://rusmuseum.ru/exhibitions/archive/leon-bakst-1866-1924/",
    "description": [
      [
        "Автопортрет 1893 года открывает в музейной подборке путь от ранней живописи Бакста к парижским сезонам Дягилева. В архив вошёл и портрет самого импресарио с няней.",
        "A self-portrait from 1893 leads from Bakst’s early painting to Diaghilev’s Paris seasons. The museum archive also includes a portrait of the impresario with his nanny."
      ],
      [
        "Найдите в списке эскиз для Иды Рубинштейн в «Клеопатре». Костюм с бронзовой краской на бумаге предоставил Музей театрального и музыкального искусства.",
        "Look for the costume design for Ida Rubinstein in Cleopatra. The Museum of Theatre and Music lent the work on paper, which includes bronze paint."
      ]
    ],
    "workIds": [
      "ru-bakst-self-portrait"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-benois-2020",
    "venueId": "spb-rusmuseum-engineers-castle",
    "category": "exhibition",
    "title": [
      "Александр Бенуа. К 150-летию со дня рождения",
      "Alexandre Benois. The 150th Anniversary of His Birth"
    ],
    "from": "2020-12-09",
    "to": "2021-05-31",
    "url": "https://rusmuseum.ru/exhibitions/archive/aleksandr-benua-k-150-letiyu-so-dnya-rozhdeniya-/",
    "description": [
      [
        "В Михайловском замке рядом с живописью Бенуа показывали иллюстрации и эскизы декораций. Петербург возникал и в пушкинском «Медном всаднике», и на Масленице из балета «Петрушка».",
        "Benois’s illustrations and stage designs joined his paintings at St Michael’s Castle. Saint Petersburg appeared in Pushkin’s The Bronze Horseman and in the Shrovetide fair from the ballet Petrushka."
      ],
      [
        "«Итальянская комедия» переносит театр под открытое небо Версаля. Найдите сцену и зрителей на музейной репродукции. Где заканчивается представление?",
        "Italian Comedy takes the theatre outside at Versailles. Find the stage and its audience in the museum image. Where does the performance end?"
      ]
    ],
    "workIds": [
      "ru-benois-comedy"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-bryullov-2024",
    "venueId": "spb-rusmuseum-mikhailovsky",
    "category": "exhibition",
    "title": [
      "Великий Карл. К 225-летию со дня рождения К. П. Брюллова",
      "The Great Karl. The 225th Anniversary of Karl Bryullov’s Birth"
    ],
    "from": "2024-10-18",
    "to": "2025-05-12",
    "url": "https://rusmuseum.ru/exhibitions/archive/velikiy-karl-k-225-letiyu-so-dnya-rozhdeniya-k-p-bryullova/",
    "description": [
      [
        "Центральным произведением юбилейной выставки стал «Последний день Помпеи». Для показа в Михайловском дворце полотно 1833 года прошло реставрацию.",
        "The Last Day of Pompeii was the centrepiece of this anniversary exhibition. The 1833 canvas underwent conservation for the display at the Mikhailovsky Palace."
      ],
      [
        "У заглавной иллюстрации в архиве стоит другая дата, 1828 год. Для сверки большого холста откройте развернутое описание и сравните его с записью Ж-5084.",
        "The archive dates its lead image to 1828. Find the large canvas in the full exhibition text and compare it with record Ж-5084."
      ]
    ],
    "workIds": [
      "ru-bryullov-pompeii"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-kuindzhi-2007",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Архип Куинджи. Из собрания Русского музея",
      "Arkhip Kuindzhi from the Russian Museum Collection"
    ],
    "from": "2007-12-26",
    "to": "2008-03-10",
    "url": "https://rusmuseum.ru/exhibitions/archive/arkhip-kuindzhi-from-the-collection-of-the-russian-museum/",
    "description": [
      [
        "Музей проследил сорок лет работы Куинджи над пейзажем. В одном списке сошлись «Радуга», «Ночное» и «Вечер на Украине».",
        "The museum traced four decades of Kuindzhi’s landscapes. Its list brings together Rainbow, Night Grazing and Evening in Ukraine."
      ],
      [
        "Сравните линию горизонта в этих трёх работах. Какая часть холста достаётся небу и где глаз встречает самый яркий участок?",
        "Compare the horizons in these three paintings. How much of each canvas belongs to the sky, and where does the brightest patch catch your eye?"
      ]
    ],
    "workIds": [
      "ru-kuindzhi-rainbow",
      "ru-kuindzhi-night-grazing",
      "ru-kuindzhi-evening"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-levitan-2010",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Исаак Левитан (1860–1900). К 150-летию со дня рождения",
      "Isaac Levitan (1860–1900). The 150th Anniversary of His Birth"
    ],
    "from": "2010-04-15",
    "to": "2010-07-14",
    "url": "https://rusmuseum.ru/exhibitions/archive/isaac-levitan-1860-1900-to-mark-the-150th-anniversary-since-the-birth-of/",
    "description": [
      [
        "В серии выставок о русском пейзаже юбилей Левитана собрал виды разных времён года. В архиве рядом с «Мартом» сохранилась подпись к небольшой «Ранней весне».",
        "Levitan’s anniversary show in the museum’s landscape series followed the changing seasons. The archive retains labels for March and the small Early Spring."
      ],
      [
        "Найдите на странице вечерние виды. В «Сумерках» и «Лунной ночи» художник дважды обращается к луне, но выбирает холсты разного формата.",
        "Look for the evening views. The moon features in both Twilight and Moonlit Night, on canvases of different proportions."
      ]
    ],
    "workIds": [
      "ru-levitan-early-spring"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-shishkin-2008",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Иван Шишкин. Из собраний Русского музея и Третьяковской галереи",
      "Ivan Shishkin from the Russian Museum and the Tretyakov Gallery"
    ],
    "from": "2008-04-24",
    "to": "2008-07-20",
    "url": "https://rusmuseum.ru/exhibitions/archive/ivan-shishkin-from-the-collections-of-the-russian-museum-and-the-tretyakov-gallery/",
    "description": [
      [
        "Два музея объединили работы Шишкина в корпусе Бенуа. Для афиши выбрали «Корабельную рощу», написанную близ родной для художника Елабуги.",
        "Two museums brought their Shishkin holdings together in the Benois Wing. The announcement featured Ship Timber Grove, painted near his native Yelabuga."
      ],
      [
        "На полотне шириной более двух с половиной метров попробуйте найти крошечных бабочек над ручьём. В музейной карточке есть подсказка, где искать отражения неба.",
        "On a canvas over two and a half metres wide, look for the tiny butterflies above the stream. The museum entry also gives a clue about where to find reflections of the sky."
      ]
    ],
    "workIds": [
      "ru-shishkin-ship-grove"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-filonov-2006",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Павел Филонов. Очевидец незримого",
      "Pavel Filonov. Witness of the Invisible"
    ],
    "from": "2006-07-17",
    "to": "2006-11-07",
    "url": "https://rusmuseum.ru/exhibitions/archive/pavel-filonov-the-witness-of-the-invisible/",
    "description": [
      [
        "Ретроспектива в корпусе Бенуа соединила рисунки на бумаге и большие холсты Филонова. В архиве выставки сохранились подписи с размерами и материалами работ.",
        "The Benois Wing retrospective brought Filonov’s works on paper together with large canvases. Its archive preserves the measurements and materials on their labels."
      ],
      [
        "Сравните «Перерождение интеллигента» и «Колхозника». Между ними прошло больше пятнадцати лет, а ширина холста уменьшилась почти втрое.",
        "Compare The Transfiguration of an Intellectual and Collective Farmer. Over fifteen years separate the two, and the later canvas is almost three times narrower."
      ]
    ],
    "workIds": [
      "ru-filonov-transfiguration",
      "ru-filonov-farmer"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-filonov-school-2023",
    "venueId": "spb-rusmuseum-marble",
    "category": "exhibition",
    "title": [
      "Школа Филонова",
      "The Filonov School"
    ],
    "from": "2023-10-06",
    "to": "2024-04-14",
    "url": "https://rusmuseum.ru/exhibitions/archive/shkola-filonova/",
    "description": [
      [
        "В Мраморном дворце проследили историю мастеров аналитического искусства. Коллектив сложился летом 1925 года и существовал до смерти Филонова в 1941 году.",
        "The Marble Palace traced the history of the Masters of Analytical Art. The group formed in the summer of 1925 and lasted until Filonov’s death in 1941."
      ],
      [
        "В списке работ найдите «Ударников» Филонова и «Двух художниц» Татьяны Глебовой. Участники школы обращались к собственному окружению.",
        "Find Filonov’s Shock Workers and Tatiana Glebova’s Two Women Artists on the checklist. Members of the school drew on the people around them."
      ]
    ],
    "workIds": [
      "ru-filonov-shock-workers"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-malevich-2013",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Казимир Малевич. До и после квадрата",
      "Kazimir Malevich. Before and After the Square"
    ],
    "from": "2013-12-05",
    "to": "2014-02-03",
    "url": "https://rusmuseum.ru/exhibitions/archive/kazimir-malevich-before-and-after-square/",
    "description": [
      [
        "Музей провёл границу между двумя периодами Малевича по «Чёрному квадрату». Рассказ начинается в театре, с оперы «Победа над Солнцем».",
        "The museum used Black Square to divide Malevich’s work into two periods. Its account opens in the theatre, with the opera Victory over the Sun."
      ],
      [
        "Проверьте даты в подписях. Малевич показал первый «Чёрный квадрат» в 1915 году, а в подборке Русского музея стоит версия примерно 1923 года.",
        "Check the dates on the labels. Malevich first exhibited Black Square in 1915. The Russian Museum’s selection features a version from around 1923."
      ]
    ],
    "workIds": [
      "ru-malevich-black-square-rm",
      "ru-malevich-red-cavalry"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "rm-filonov-2002",
    "venueId": "spb-rusmuseum-benois",
    "category": "exhibition",
    "title": [
      "Павел Филонов",
      "Pavel Filonov"
    ],
    "from": "2002-01-01",
    "to": "2003-03-01",
    "url": "https://rusmuseum.ru/exhibitions/archive/pavel-filonov/",
    "description": [
      [
        "В корпусе Бенуа музей отвёл отдельный зал двенадцати работам Филонова. В архивном описании рядом с «Пиром королей» названы «Германская война» и «Белая картина».",
        "The museum devoted a room in the Benois Wing to twelve works by Filonov. Its archived text lists The German War and White Painting alongside The Feast of Kings."
      ],
      [
        "Обратите внимание на датировку «Пира королей». В тексте о зале стоит один год, а в каталоге произведений — два. Даты в афише относятся к архивной записи об открытии зала.",
        "Compare the dates for The Feast of Kings. The gallery text gives a single year, the collection entry a range. The calendar dates refer to the archived announcement of the gallery opening."
      ]
    ],
    "workIds": [
      "ru-filonov-feast"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-1970-fifty",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Шедевры пятидесяти веков",
      "Masterpieces of Fifty Centuries"
    ],
    "from": "1970-11-14",
    "to": "1971-06-01",
    "url": "https://www.metmuseum.org/art/collection/search/436037",
    "description": [
      [
        "На выставке встретились «Суд Париса» Лукаса Кранаха Старшего и вид Понтуаза кисти Писсарро. В каталоге у них номера 233 и 372.",
        "The exhibition brought together Lucas Cranach the Elder’s Judgment of Paris and Pissarro’s view of Pontoise. They were catalogue numbers 233 and 372."
      ],
      [
        "В карточках The Met откройте раздел Exhibition History. Там можно узнать, под каким вариантом названия показали пейзаж Писсарро.",
        "Open Exhibition History on the Met records to see which spelling of the place name appeared beside Pissarro’s landscape."
      ]
    ],
    "workIds": [
      "met-435728",
      "met-435739",
      "met-435802",
      "met-435809",
      "met-435844",
      "met-435851",
      "met-435882",
      "met-436037",
      "met-436105",
      "met-436121",
      "met-436244",
      "met-436528",
      "met-436575",
      "met-436579",
      "met-436851",
      "met-436947",
      "met-436964",
      "met-436966",
      "met-437133",
      "met-437299",
      "met-437329",
      "met-437394",
      "met-437447",
      "met-437549",
      "met-437609",
      "met-437654",
      "met-437881",
      "met-437891",
      "met-437926",
      "met-438814",
      "met-438815",
      "met-438820",
      "met-438821",
      "met-436139"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "moma-1973-theatre",
    "venueId": "new-york-moma",
    "category": "exhibition",
    "title": [
      "Живописцы для театра. Знакомство с театральной коллекцией",
      "Painters for the Theatre: An Invitation to the Theatre Arts Collection"
    ],
    "from": "1973-11-19",
    "to": "1974-01-13",
    "url": "https://www.metmuseum.org/art/collection/search/492554",
    "description": [
      [
        "На выставке MoMA под номером 1048 были представлены эскизы Александра Бенуа и Робера Делоне. Оба листа в тот момент находились в музее на длительной ссуде.",
        "MoMA exhibition 1048 included designs by Alexander Benois and Robert Delaunay. Both sheets were then on extended loan to the museum."
      ],
      [
        "Общего названия «Городская сцена» мало. Под номером 2 в машинописном списке Бенуа связан с третьим действием «Золотого петушка», а под номером 13 Делоне — с «Клеопатрой».",
        "The title City Scene leaves the production open. The typed checklist connects Benois with Act III of The Golden Cockerel at number 2 and Delaunay with Cleopatra at number 13."
      ]
    ],
    "workIds": [
      "met-492554",
      "met-492558"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-1977-degas",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Дега в Метрополитен-музее",
      "Degas in the Metropolitan"
    ],
    "from": "1977-02-26",
    "to": "1977-09-04",
    "url": "https://www.metmuseum.org/art/collection/search/436134",
    "description": [
      [
        "На выставке можно было проследить, как Дега разрабатывал один мотив в масле, пастели и росписи по шёлку. Найдите два веера 1879 года.",
        "The exhibition traced a single motif across oils, pastels and painted silk. Look for two fans made in 1879."
      ],
      [
        "«Танцовщицу на сцене» в перечне графики записали под номером 21. Английское заглавие в этом списке немного отличается от современного.",
        "Dancer Onstage appeared as number 21 among the works on paper. The checklist used the alternative title Dancer on the Stage."
      ]
    ],
    "workIds": [
      "met-436121",
      "met-436123",
      "met-436132",
      "met-436134",
      "met-436135",
      "met-436136",
      "met-436138",
      "met-436139",
      "met-436140",
      "met-436141",
      "met-436142",
      "met-436143",
      "met-436145"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2001-friedrich",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Каспар Давид Фридрих. Созерцающие луну",
      "Caspar David Friedrich: Moonwatchers"
    ],
    "from": "2001-09-11",
    "to": "2001-11-11",
    "url": "https://www.metmuseum.org/exhibitions/listings/2001/caspar-david-friedrich",
    "description": [
      [
        "Нью-йоркское полотно Фридриха показали рядом с двумя версиями из Дрездена и Берлина. Музей приобрёл свой вариант в 2000 году.",
        "The Met placed its newly acquired Friedrich beside versions from Dresden and Berlin. It had bought its painting in 2000."
      ],
      [
        "Сравните пары фигур. На берлинской картине на луну смотрят мужчина и женщина, на нью-йоркской — двое мужчин.",
        "Compare the pairs of figures. A man and a woman watch the moon in the Berlin version, two men in the New York one."
      ]
    ],
    "workIds": [
      "met-438417"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2014-greco",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Эль Греко в Нью-Йорке",
      "El Greco in New York"
    ],
    "from": "2014-11-04",
    "to": "2015-02-01",
    "url": "https://www.metmuseum.org/exhibitions/listings/2014/el-greco",
    "description": [
      [
        "К четырёхсотлетию со дня смерти Эль Греко Метрополитен-музей и Испанское общество Америки объединили работы из двух собраний.",
        "On the four-hundredth anniversary of El Greco’s death, The Met and the Hispanic Society of America brought works from their two collections together."
      ],
      [
        "Сравните линии горизонта на «Виде Толедо» и взгляд кардинала на портрете. Каталог подтверждает участие обеих работ.",
        "Compare the horizon in View of Toledo with the cardinal’s gaze in his portrait. The exhibition histories identify both paintings."
      ]
    ],
    "workIds": [
      "met-436573",
      "met-436575"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2017-bakst",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Рисунки и гравюры. Избранное из постоянного собрания",
      "Drawings and Prints: Selections from the Permanent Collection"
    ],
    "from": "2017-05-09",
    "to": "2017-08-07",
    "url": "https://www.metmuseum.org/art/collection/search/334999",
    "description": [
      [
        "В этой ротации графики встретились портрет Иды Рубинштейн, сценография и костюмы Льва Бакста. Даты показа записаны у каждого листа в разделе Exhibition History.",
        "This rotation brought together Léon Bakst’s portrait of Ida Rubinstein, set designs and costumes. Each record gives the dates under Exhibition History."
      ],
      [
        "Найдите парные эскизы для лондонского балета. В перечень показанных листов попала придворная дама, но для её спутника отдельного подтверждения нет.",
        "Find the paired designs associated with the London ballet. The female courtier has a verified exhibition entry. The companion sheet has no equivalent confirmation."
      ]
    ],
    "workIds": [
      "met-334999",
      "met-335000",
      "met-335002",
      "met-336946",
      "met-489364",
      "met-698631",
      "met-698632",
      "met-698633",
      "met-698634"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "nyu-2019-hymn",
    "venueId": "new-york-isaw",
    "category": "exhibition",
    "title": [
      "Гимн Аполлону. Античный мир и Русские балеты",
      "Hymn to Apollo: The Ancient World and the Ballets Russes"
    ],
    "from": "2019-03-06",
    "to": "2019-06-02",
    "url": "https://isaw.nyu.edu/exhibitions/ballets-russes",
    "description": [
      [
        "В Институте изучения древнего мира античная керамика и скульптура соседствовали с эскизами, фотографиями и костюмами труппы Дягилева.",
        "At the Institute for the Study of the Ancient World, ancient pottery and sculpture shared the galleries with designs, photographs and costumes from Diaghilev’s company."
      ],
      [
        "В перечне три пейзажа к «Дафнису и Хлое». Узнать акварель с пастухами помогают размер 33,3 × 50,2 см и номер 22.226.2.",
        "The checklist contains three landscapes for Daphnis and Chloé. Dimensions of 33.3 × 50.2 cm and accession 22.226.2 pick out the watercolour with shepherds."
      ]
    ],
    "workIds": [
      "met-335002",
      "met-698631",
      "met-698634",
      "met-492558"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2023-cypresses",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Кипарисы Ван Гога",
      "Van Gogh’s Cypresses"
    ],
    "from": "2023-05-22",
    "to": "2023-08-27",
    "url": "https://www.metmuseum.org/exhibitions/van-gogh-cypresses",
    "description": [
      [
        "Около сорока работ прослеживали путь одного мотива от Арля до Сен-Реми. Рядом с живописью показали рисунки и иллюстрированные письма.",
        "Some forty works followed a single motif from Arles to Saint-Rémy. Drawings and illustrated letters appeared alongside the paintings."
      ],
      [
        "Сопоставьте сад, проданный на Christie’s, и «Пшеничное поле» из The Met. В каталоге выставки у сада есть две близкие по названию, но другие композиции.",
        "Compare the orchard sold at Christie’s with The Met’s Wheat Field. The exhibition list includes two other orchards with very similar titles."
      ]
    ],
    "workIds": [
      "met-436535",
      "van-gogh-verger"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2023-manet-degas",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Мане и Дега",
      "Manet/Degas"
    ],
    "from": "2023-09-24",
    "to": "2024-01-07",
    "url": "https://www.metmuseum.org/exhibitions/manet-degas",
    "description": [
      [
        "Более 160 картин и работ на бумаге составили двойной портрет художников, которые дружили и соперничали в Париже XIX века.",
        "More than 160 paintings and works on paper traced a friendship and rivalry in nineteenth-century Paris."
      ],
      [
        "Сравните, как Мане ставит фигуру певца в центре холста, а Дега отводит главную роль букету и смещает модель к краю.",
        "Compare the central figure of Manet’s singer with Degas’s sitter, pushed to the edge by a bouquet."
      ]
    ],
    "workIds": [
      "met-436121",
      "met-436944",
      "met-436947",
      "met-436964",
      "met-436141"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2024-siena",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Сиена. Расцвет живописи, 1300–1350",
      "Siena: The Rise of Painting, 1300–1350"
    ],
    "from": "2024-10-13",
    "to": "2025-01-26",
    "url": "https://www.metmuseum.org/exhibitions/siena-the-rise-of-painting-1300-1350",
    "description": [
      [
        "Выставка The Met и лондонской Национальной галереи собрала более ста работ. В центре внимания — сиенские мастера первой половины XIV века.",
        "The Met and London’s National Gallery assembled more than a hundred works by artists of early fourteenth-century Siena and their peers."
      ],
      [
        "«Святой Андрей» Симоне Мартини позволяет представить масштаб небольшого переносного алтаря. В исходном ансамбле было пять частей.",
        "Simone Martini’s Saint Andrew gives a sense of the scale of a small portable altarpiece. The original ensemble had five parts."
      ]
    ],
    "workIds": [
      "met-437675"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2026-costume",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Искусство костюма",
      "Costume Art"
    ],
    "from": "2026-05-10",
    "to": "2027-01-10",
    "url": "https://www.metmuseum.org/exhibitions/costume-art",
    "description": [
      [
        "Институт костюма открыл новые галереи у Большого зала. Одежду разместили рядом с работами из других отделов музея, чтобы сопоставить способы изображения тела.",
        "The Costume Institute inaugurated new galleries beside the Great Hall. Garments sit alongside objects from other departments to compare ways of representing the body."
      ],
      [
        "В зале 099 ищите «Ирисы» Ван Гога и этюд Сёра. Участие обоих полотен подтверждает поимённый перечень экспонатов.",
        "Look for Van Gogh’s Irises and Seurat’s study in Gallery 099. The exhibition checklist names both works."
      ]
    ],
    "workIds": [
      "met-436528",
      "met-437658"
    ],
    "checked": "2026-12-15"
  },
  {
    "id": "met-tiffany-design",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Рисунки из мастерских Луиса Комфорта Тиффани",
      "Designing the Gilded Age: Drawings from the Studios of Louis C. Tiffany"
    ],
    "from": "2026-10-22",
    "to": "2027-02-07",
    "url": "https://www.metmuseum.org/exhibitions/designing-the-gilded-age-drawings-from-the-studios-of-louis-c-tiffany",
    "description": [
      [
        "В залах 691–693 можно увидеть, какими были витраж, лампа или мозаика на бумаге. Эскизы делали дизайнеры мастерских Тиффани.",
        "In Galleries 691–693, windows, lamps and mosaics begin on paper. These drawings came from designers in Tiffany’s studios."
      ],
      [
        "Выберите фрагмент витража и проследите, как автор разделил рисунок на участки будущего стекла. Затем загляните в библиотеку Ватсона за рекламными изданиями той же фирмы.",
        "Choose a window design and trace the divisions between future pieces of glass. Then look for the firm’s advertising in the Watson Library."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-tiffany-advertising",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Как продавали дизайн. Реклама мастерских Тиффани",
      "Marketing the Gilded Age: Advertising Publications from the Studios of Louis C. Tiffany"
    ],
    "from": "2026-10-29",
    "to": "2027-02-16",
    "url": "https://www.metmuseum.org/exhibitions/marketing-the-gilded-age-advertising-publications-from-the-studios-of-louis-c-tiffany",
    "description": [
      [
        "Библиотека Ватсона показывает иллюстрированные рекламные буклеты, выпущенные фирмой Тиффани между 1896 и 1922 годами.",
        "The Watson Library displays illustrated advertising pamphlets issued by Tiffany’s firm between 1896 and 1922."
      ],
      [
        "Сравните печатные страницы с рабочими рисунками в залах 691–693. Что осталось от авторской линии после того, как у вещи появился покупатель?",
        "Compare the printed pages with working drawings in Galleries 691–693. What survives of the designer’s line when the drawing has a customer to address?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-orientalism",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Ориентализм. Между фактом и фантазией",
      "Orientalism: Between Fact and Fantasy"
    ],
    "from": "2026-06-12",
    "to": "2027-02-28",
    "url": "https://www.metmuseum.org/exhibitions/orientalism-between-fact-and-fantasy",
    "description": [
      [
        "Маршрут начинается с похода Наполеона в Египет в 1798 году и завершается живописью Османа Хамди-бея.",
        "The route starts with Napoleon’s invasion of Egypt in 1798 and ends with paintings by Osman Hamdi Bey."
      ],
      [
        "Проследите, как произведения исламского искусства попадали к европейским торговцам, в частные собрания и на международные выставки. С какими представлениями о Востоке они сталкивались?",
        "Follow works of Islamic art into European dealerships, private collections and international exhibitions. Which ideas about the East did they encounter?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-liu-wei",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Лю Вэй. Скульптуры на фасаде The Met",
      "The Genesis Facade Commission: Liu Wei"
    ],
    "from": "2026-09-17",
    "to": "2027-06-08",
    "url": "https://www.metmuseum.org/exhibitions/the-genesis-facade-commission-liu-wei",
    "description": [
      [
        "В четырёх нишах фасада на Пятой авеню установлены скульптуры пекинского художника Лю Вэя. Начните осмотр с противоположной стороны улицы.",
        "Four sculptures by Beijing artist Liu Wei occupy the façade niches on Fifth Avenue. Take a first look from across the street."
      ],
      [
        "Сопоставьте силуэты с архитектурой фасада. В одной композиции можно узнать очертания тела, в другой — фрагменты городской среды.",
        "Compare the silhouettes with the façade. Look for outlines of bodies and fragments of the city among the forms."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-creche-2026",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Ёлка и неаполитанский рождественский вертеп",
      "Christmas Tree and Neapolitan Baroque Crèche"
    ],
    "from": "2026-11-24",
    "to": "2027-01-06",
    "url": "https://www.metmuseum.org/exhibitions/christmas-tree-and-neapolitan-baroque-creche-2026",
    "description": [
      [
        "В зале 305 под шестиметровой голубой елью разыгрывается сцена Рождества. Среди фигур XVIII века можно разглядеть жителей средиземноморского порта.",
        "In Gallery 305 a Nativity scene unfolds beneath a twenty-foot blue spruce. Look for the people of a Mediterranean port among the eighteenth-century figures."
      ],
      [
        "Поднимите взгляд к ангелам в шёлковых одеждах. За ними видна испанская решётка хора из собора Вальядолида.",
        "Look up at angels dressed in silk. Behind them stands a Spanish choir screen from the cathedral of Valladolid."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-nanjing",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Нанкин XVII века. Память города",
      "City of Memory: Nanjing in the Seventeenth Century"
    ],
    "from": "2026-06-27",
    "to": "2027-01-03",
    "url": "https://www.metmuseum.org/exhibitions/city-of-memory-nanjing-in-the-17th-century",
    "description": [
      [
        "После падения династии Мин в 1644 году виды прежней столицы приобрели новый смысл для художников и поэтов.",
        "After the fall of the Ming dynasty in 1644, views of the former capital gained new associations for artists and poets."
      ],
      [
        "В залах 210–216 найдите два изображения одной местности. Сравните уцелевшие стены и храмы с тем, что сохранилось в стихах.",
        "In Galleries 210–216 look for two views of the same place. Compare surviving walls and temples with the landscape preserved in verse."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-parade",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Нет слов. «Парад» Сая Левена",
      "There Are No Words: Si Lewen's Parade"
    ],
    "from": "2026-10-01",
    "to": "2027-01-05",
    "url": "https://www.metmuseum.org/exhibitions/there-are-no-words-si-lewens-parade",
    "description": [
      [
        "В зале 690 собран цикл из 63 рисунков углём, карандашом и тушью. Сай Левен задумал его после Второй мировой войны.",
        "Gallery 690 brings together 63 drawings in charcoal, pencil and ink. Si Lewen conceived the cycle after the Second World War."
      ],
      [
        "Пройдите вдоль последовательности листов. В какой момент торжественное шествие на рисунках сменяется скорбью?",
        "Follow the sheets in sequence. Where does the celebratory procession give way to mourning?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-crypt",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "После жизни. Современное искусство в византийской крипте",
      "Afterlives: Contemporary Art in the Byzantine Crypt"
    ],
    "from": "2024-01-29",
    "to": "2027-01-10",
    "url": "https://www.metmuseum.org/exhibitions/afterlives-contemporary-art-in-the-byzantine-crypt",
    "description": [
      [
        "Под парадной лестницей музея сохранилось небольшое пространство с кирпичными стенами и арочными проёмами. Это зал 302.",
        "A small space with exposed brick walls and arched openings lies beneath the museum’s Grand Staircase. This is Gallery 302."
      ],
      [
        "Здесь современные работы соседствуют с погребальными предметами византийского Египта. Найдите два способа изобразить жизнь после смерти.",
        "Contemporary works share the room with funerary objects from Byzantine Egypt. Find two different ways of picturing the afterlife."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-postwar-japan",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Длинная тень. Послевоенная Япония в объективе",
      "A Long Shadow: Postwar Japan Through the Lens"
    ],
    "from": "2026-11-12",
    "to": "2027-05-02",
    "url": "https://www.metmuseum.org/exhibitions/a-long-shadow-postwar-japan-through-the-lens",
    "description": [
      [
        "Японские фотографы обращались к жизни на Окинаве и в городах у американских баз. Американская оккупация архипелага продолжалась до 1972 года.",
        "Japanese photographers turned to life in Okinawa and in towns beside American bases. The US occupation of the archipelago lasted until 1972."
      ],
      [
        "В зале 851 выберите уличную сцену. По каким вывескам и деталям одежды можно попробовать датировать снимок до чтения этикетки?",
        "Choose a street scene in Gallery 851. Which signs and items of clothing might date the photograph before you consult the label?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-tapa",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Тапа. Искусство дара в Полинезии",
      "Tapa: Art of the Gift in Polynesia"
    ],
    "from": "2026-11-02",
    "to": "2027-12-12",
    "url": "https://www.metmuseum.org/exhibitions/tapa-art-of-the-gift-in-polynesia",
    "description": [
      [
        "Полинезийские мастерицы вместе делают и расписывают тапа из внутреннего слоя коры бумажной шелковицы.",
        "In Polynesia, groups of women make and paint tapa using the inner bark of the paper mulberry."
      ],
      [
        "В зале 359 проследите повтор геометрического мотива. Такие полотнища играют важную роль в церемониях обмена дарами.",
        "Trace a repeated geometric motif in Gallery 359. These cloths play an important part in ceremonial gift exchanges."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-versailles",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Дэвид Хартт. Периферии",
      "David Hartt: Peripheries"
    ],
    "from": "2026-09-25",
    "to": "2027-02-07",
    "url": "https://www.metmuseum.org/exhibitions/david-hartt-peripheries",
    "description": [
      [
        "В зале 735 Дэвид Хартт поместил два экрана внутрь панорамного вида Версаля, написанного Джоном Вандерлином в 1818–1819 годах.",
        "In Gallery 735 David Hartt placed two screens within John Vanderlyn’s panorama of Versailles, painted in 1818–19."
      ],
      [
        "Смените точку обзора. В какой части панорамы увиденное на экране продолжает нарисованный пейзаж?",
        "Change your vantage point. Where does the image on the screen seem to continue the painted landscape?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-clouds",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "В погоне за облаками",
      "Chasing Clouds"
    ],
    "from": "2026-09-14",
    "to": "2027-02-28",
    "url": "https://www.metmuseum.org/exhibitions/chasing-clouds",
    "description": [
      [
        "В начале XIX века метеорологи учились классифицировать облака, а художники пытались уловить быстрые изменения неба на пленэре.",
        "In the early nineteenth century meteorologists began classifying clouds as artists tried to catch a changing sky outdoors."
      ],
      [
        "В зале 852 обратите внимание на ранние фотографии. Небо иногда дорисовывали или печатали со второго негатива.",
        "Look closely at early photographs in Gallery 852. Skies were sometimes painted in or printed from a second negative."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-savonnerie",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Ковёр короля. Людовик XIV и мануфактура Савоннери",
      "A King’s Carpet: Louis XIV and the Savonnerie"
    ],
    "from": "2026-09-08",
    "to": "2028-03-05",
    "url": "https://www.metmuseum.org/exhibitions/a-kings-carpet-louis-xiv-and-the-savonnerie",
    "description": [
      [
        "В 1668 году Людовик XIV заказал парижской мануфактуре ковёр для Большой галереи Лувра. На 440 метров галереи рассчитали 92 части.",
        "In 1668 Louis XIV ordered a carpet for the Grande Galerie of the Louvre. The Paris manufactory planned 92 sections for its 440 metres."
      ],
      [
        "В залах 524–528 ищите три ковра из собрания The Met. Представьте расстояние, которое пришлось бы пройти вдоль всего ансамбля.",
        "Look for three carpets from The Met’s collection in Galleries 524–528. Imagine walking the entire length of the ensemble."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-della-robbia",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Новое знакомство с делла Роббиа",
      "Rediscovering Della Robbia at The Met"
    ],
    "from": "2026-08-10",
    "to": "2028-01-17",
    "url": "https://www.metmuseum.org/exhibitions/rediscovering-della-robbia-at-the-met",
    "description": [
      [
        "Около 1440 года Лука делла Роббиа разработал способ покрывать глазурью терракотовые рельефы. Во Флоренции семейное дело продолжили Андреа и Джованни.",
        "Around 1440 Luca della Robbia developed a method of glazing terracotta reliefs. Andrea and Giovanni continued the family workshop in Florence."
      ],
      [
        "В зале 521 посмотрите на рельеф сбоку и прямо. Как меняется свет на глазури при повороте головы?",
        "View a relief in Gallery 521 from the side and then head on. How does the light change on the glaze?"
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-val-kill",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Мебельная мастерская Вэл-Килл",
      "Cottage Industry: The Val-Kill Furniture Shop"
    ],
    "from": "2026-07-18",
    "to": "2027-05-09",
    "url": "https://www.metmuseum.org/exhibitions/cottage-industry-the-val-kill-furniture-shop",
    "description": [
      [
        "В 1926 году Элеонора Рузвельт, Нэнси Кук, Мэрион Дикерман и Кэролайн О’Дэй основали мебельное предприятие Вэл-Килл.",
        "In 1926 Eleanor Roosevelt, Nancy Cook, Marion Dickerman and Caroline O’Day founded the Val-Kill furniture enterprise."
      ],
      [
        "К столетию мастерской музей собрал в зале 746 North мебель, создатели которой обращались к ранним американским образцам из коллекции The Met.",
        "For the workshop’s centenary, Gallery 746 North displays furniture whose makers looked to early American pieces at The Met."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-korea",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Оборотная сторона. Новый взгляд на искусство Кореи",
      "Flip Sides: See Korean Art Anew"
    ],
    "from": "2026-03-16",
    "to": "2027-05-31",
    "url": "https://www.metmuseum.org/exhibitions/flip-sides-seeing-korean-art-anew",
    "description": [
      [
        "В зале 233 можно разглядеть внутреннюю и обратную стороны корейских предметов. В выставку с меняющейся экспозицией включили около пятидесяти работ.",
        "Gallery 233 reveals the insides and backs of Korean objects. About fifty works take part in the rotating display."
      ],
      [
        "Больше половины предметов музей показывает впервые. Попробуйте по следам обработки определить, как соединяли части выбранной вещи.",
        "More than half the objects are on display for the first time. Look for traces of how the maker joined the parts together."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "nyu-rodin-egypt",
    "venueId": "new-york-isaw",
    "category": "exhibition",
    "title": [
      "Египет Родена",
      "Rodin’s Egypt"
    ],
    "from": "2025-11-19",
    "to": "2026-03-15",
    "url": "https://isaw.nyu.edu/exhibitions/rodin",
    "description": [
      [
        "Из Музея Родена в Нью-Йорк приехали более шестидесяти предметов. Среди них были египетские древности из личной коллекции скульптора.",
        "More than sixty works came to New York from the Musée Rodin. They included Egyptian antiquities from the sculptor’s own collection."
      ],
      [
        "Сравните, как Роден и древние мастера работали с человеческой фигурой. Даты выставки сохранены в разделе Past Exhibitions института.",
        "Compare Rodin’s handling of the human figure with that of ancient artists. The institute records the dates under Past Exhibitions."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "nyu-2027-meyer",
    "venueId": "new-york-isaw",
    "category": "lecture",
    "title": [
      "Герои Древней Греции и Китая эпохи Сражающихся царств",
      "Men of Constant Sorrow: Comparing Heroes of Warring States China and Ancient Greece"
    ],
    "from": "2027-02-24",
    "to": "2027-02-24",
    "url": "https://isaw.nyu.edu/events/meyer-constant-sorrow",
    "description": [
      [
        "Эндрю Мейер из Бруклинского колледжа сопоставит Одиссея и китайского государственного деятеля У Цзысюя. Оба героя пережили множество воплощений в литературе и на сцене.",
        "Andrew Meyer of Brooklyn College compares Odysseus with the Chinese statesman Wu Zixu. Both figures have had many lives in literature and on stage."
      ],
      [
        "Лекция в аудитории института начинается в 17:30 по нью-йоркскому времени. Организаторы требуют предварительной регистрации.",
        "The talk begins at 5:30 pm New York time in the institute’s lecture hall. Advance registration is required."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
  },
  {
    "id": "met-2027-ancients",
    "venueId": "new-york-met-fifth-avenue",
    "category": "exhibition",
    "title": [
      "Рембрандт и античность",
      "Rembrandt and the Ancients"
    ],
    "from": "2027-11-07",
    "to": "2028-02-06",
    "url": "https://www.metmuseum.org/exhibitions/rembrandt-and-the-ancients",
    "description": [
      [
        "The Met и Лувр готовят выставку о том, как Рембрандт читал древних авторов и изучал искусство Средиземноморья. Объявлено более 125 произведений.",
        "The Met and the Louvre are preparing an exhibition on Rembrandt’s reading of ancient authors and his study of Mediterranean art. More than 125 objects have been announced."
      ],
      [
        "На афише воспроизведён фрагмент «Аристотеля с бюстом Гомера». Окончательный состав займёт отдельную проверку по перечню экспонатов.",
        "The announcement reproduces a detail of Aristotle with a Bust of Homer. The final selection awaits verification against an exhibition checklist."
      ]
    ],
    "workIds": [],
    "checked": "2026-12-15"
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

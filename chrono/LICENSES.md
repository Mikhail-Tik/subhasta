# Что встроено в ChronoGlobe и на каких условиях

Тексты лицензий лежат рядом, в `licenses/` (их копирует `npm run pack` из установленных пакетов, чтобы они всегда отвечали
закреплённым версиям). Это перечень, а не юридическое заключение.

## В собранной странице

| Что | Версия | Лицензия | Где условие выполнено |
| --- | --- | --- | --- |
| three.js | 0.187.0 | MIT | текст лицензии — в начале собранной страницы и в `licenses/three-MIT.txt` |
| Cormorant Garamond (через `@fontsource/cormorant-garamond`) | 5.3.0 | SIL OFL 1.1 | авторство и лицензия — в самих файлах шрифта; файлы WOFF2 и текст `cormorant-garamond-OFL.txt` лежат рядом со страницей (`assets/`); копия — `licenses/` |
| Manrope (через `@fontsource-variable/manrope`) | 5.3.0 | SIL OFL 1.1 | то же; `assets/manrope-OFL.txt` |
| JetBrains Mono (через `@fontsource-variable/jetbrains-mono`) | 5.3.0 | SIL OFL 1.1 | то же; `assets/jetbrains-mono-OFL.txt` |

Рядом со страницей лежат только кириллические и латинские начертания, которые она использует; браузер читает файл начертания,
когда экрану нужен его знак (`unicode-range`). Наружу страница не обращается.

## Данные и изображения

| Что | Откуда | Условия |
| --- | --- | --- |
| «Рассвет гонца» (`src/field3d/courier/`) | Модели и постановка ChronoGlobe. Анатомические ориентиры коня из `shared/horseform.ts`, детали формы по `geometry.ts` и `room/`, ружьё и сума из `room/shapes/field1812.ts`, очаг из `room/hearth.ts`. Уздечка, грива, глаза, поводья, посадка, одежда, рельеф, небо, кроны, мешки, рогожа, верёвки и струи выдоха созданы для проекта | Исключения для основы человека и карт материалов ниже. Снимки в журнале — кадры из браузера. |
| `courier/bay.glb`, туловище и ноги гнедого | Собственная сетка и скелет ChronoGlobe в Blender по пропорциям `shared/horseform.ts`. Голова, грива и сбруя собираются в сцене | Создано для проекта. |
| `courier/camp.glb` и `courier/march.glb`, человек | [MakeHuman, HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data), `3dobjs/base.obj`, `targets/macrodetails/caucasian-male-{young,old}`, `universal-male-young-maxmuscle-averageweight`, `rigs/default.mhskel`, `default_weights.mhw`. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier. Переработаны голова, шея и кисти, веса век и пальцев. Собственная одежда и скелет в Blender | [CC0 1.0](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.md), графические данные, код MakeHuman не включён. |
| Карты внутри `courier/camp.glb`, лица и кисти | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html), Mindfront (Aksel, цвет, нормали и обратная карта блеска), jartur69 (Middleage Slavic Male, цвет), MargaretToigo (Light Skin Male Freckles, цвет). WebP. Происхождение от сканирования лиц не установлено | CC0 1.0, указана у каждой позиции пакета. |
| Карты внутри `courier/camp.glb`, поверхности | [Poly Haven](https://polyhaven.com/license). Rob Tuytel — [кожа](https://polyhaven.com/a/brown_leather), [кора](https://polyhaven.com/a/bark_brown_01), [грунт](https://polyhaven.com/a/brown_mud_03). Charlotte Baglioni — [трава](https://polyhaven.com/a/grass_ground). colormass (съёмка), Rico Cilliers (обработка) — [фактура ткани](https://polyhaven.com/a/poly_wool_herringbone). Современный образец волокон использован для передачи ворса, состав и рисунок исторического сукна по нему не устанавливались | CC0 1.0. Локальные WebP из карт 1K. Цвет, высота и нормали OpenGL с шероховатостью в синем канале. |
| `src/lomonosov/live.bin`, кисти рук | [MakeHuman, HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data), `3dobjs/base.obj`. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier. Взяты из `courier/camp.glb` ветки `codex/astra-g1`, поставлены заново | CC0 1.0, графические данные; код MakeHuman не включён |
| `src/lomonosov/lab-*.webp`, кожа кистей | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html): MargaretToigo (Light Skin Male Freckles, цвет), Mindfront (Aksel, нормали) | CC0 1.0 |
| `src/duel/place.bin`, тела и лица людей | [MakeHuman, HM08](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data): `3dobjs/base.obj`, цели `targets/`, `rigs/default.mhskel`, `default_weights.mhw`. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier. Черты подобраны под портреты, позы, одежда, волосы и мех сделаны в проекте (`tools/duel/`, Blender) | CC0 1.0, графические данные; код MakeHuman не включён |
| `src/duel/light-*.webp`, кожа лиц и ворс сукна | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html): MargaretToigo (Light Skin Male Freckles, цвет); [Poly Haven](https://polyhaven.com/a/poly_wool_herringbone), colormass и Rico Cilliers (рельеф ткани). Взяты из `courier/camp.glb` | CC0 1.0 |
| Портреты, по которым лепились лица дуэли (сами изображения на странице не показаны) | Маска Пушкина и портрет Дантеса: П. Е. Щёголев, «Дуэль и смерть Пушкина», 1917, с. 13 и 64 (скан archive.org), общественное достояние. Гравюра Т. Райта, 1837: смотрена в Google Arts & Culture (Государственный музей А. С. Пушкина), только рабочий образец. Лицо д'Аршиака: реконструкция без портрета | изображения в репозиторий не входят |
| Остальное в `src/duel/`: снег, тропа, деревья, шинель, шубы, сани, небо, свет | сделано в проекте, `tools/duel/` (Blender) | — |
| Остальное в `src/lomonosov/`: стол, весы, стекло, комната, ткань, свет | сделано в проекте, `tools/lomonosov/` (Blender) | — |
| `src/subjects/pictures/`: картинки опытов и сцен, доска парты, полёт к дому лаборатории | кадры собственных сцен проекта (`src/lomonosov`, `src/austerlitz`, двор 1752 года) и доска, посчитанная программой; кисти рук на кадрах стола: MakeHuman, как выше | — |
| Рельеф и крупные плитки (`docs/img/relief/`, и нарезанная из них пирамида глобуса `globe/`, `tools/globe_tiles.py`) | Natural Earth II и серый рельеф Natural Earth | общественное достояние |
| Рельеф крупным планом: уровни 2–6 глобуса (`docs/img/relief/globe/fine/`, `tools/globe_fine.py`) | цвет — Natural Earth; тень и берег — высоты AWS Terrain Tiles (Tilezen) на зумах 7–9: ETOPO1 (NOAA), SRTM и GMTED2010 (USGS), в Европе на зуме 9 EU-DEM (Copernicus) | ETOPO1, SRTM, GMTED — общественное достояние; EU-DEM — свободно с указанием: «produced using Copernicus data and information funded by the European Union — EU-DEM layers» (строка стоит в «О проекте и источниках»). Источники зумов 7–9 — по `docs/data-sources.md` проекта Joerd; британских, австрийских и норвежских данных, у которых свои условия, на этих зумах нет |
| Вода у Петербурга на мелких плитках глобуса (`data/globe/water/petersburg.*`, `tools/globe_water.py`; уровни 3–6) | ESA WorldCover 10 m 2021 v200, класс 80 (постоянные воды) | CC BY 4.0: «© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium» (строка стоит в «О проекте и источниках»); слой изменён: замкнута дамба 2011 года, узкие реки расширены до полутора пикселей |
| Реки и береговая линия | Natural Earth, векторные данные | общественное достояние |
| Числа Великой армии | Ш. Ж. Минар, «Carte figurative…», Париж, 1869 | общественное достояние |
| Оцифровка карты Минара (`data/research/v38/minard/*.csv`) | пакет R HistData (М. Френдли); исходный файл — Л. Уилкинсон, «The Grammar of Graphics» | пакет распространяется под GPL-2 \| GPL-3 |
| Даты, события, погода | исследовательская база проекта (`data/research/`), у каждой записи свой источник и отметка V/S/U | — |
| Картины и листы музеев и библиотек к главам и сценам (`docs/img/v35/`, 161 файл; раскладка по главам — `docs/img/relief/field/pictures-war-1812.json`) | Библиотека Конгресса, Коллекция Энн С. К. Браун (Брауновский университет), Национальная галерея искусства (Вашингтон), Рейксмюсеум, Чикагский институт искусств, Метрополитен-музей, Государственный архив Баден-Вюртемберга и Финское агентство наследия (через Europeana), Нью-Йоркская публичная библиотека, Кливлендский музей искусств и другие | у каждой — строка прав самого учреждения: общественное достояние, CC0, «No known restrictions on publication» (Библиотека Конгресса), «No Copyright – United States» (Коллекция Браун; автор проекта 22 декабря 2026 г. решил эти листы оставить), CC BY 3.0 и 4.0 (Баден-Вюртемберг, Финляндия: автор и лицензия идут в подписи вместе с картиной) |
| Архивные листы уроков на земле (`docs/img/relief/archive/`, 18) | Библиотека Конгресса (13): снимки С. М. Прокудина-Горского 1911–1912 гг., фотохромы около 1890–1906 гг., литографии 1838–1841 гг.; Internet Archive: четыре листа Х. В. Фабера дю Фора (скан Google Books, воспроизведение 1895 г.) и Бастилия Прийора и Берто (Исследовательский институт Гетти, издание 1804 г.) | «No known restrictions on publication» или «on reproduction» (Библиотека Конгресса); Public Domain Mark 1.0 (листы Фабера дю Фора); «Not in copyright» (карточка Internet Archive у листа Гетти) |
| Портреты полки чтения (`chrono/src/data/eras/europe/reading-*.webp`, 6) | четыре — листы издания В. М. Вороновского «Отечественная война 1812 г. в пределах Смоленской губернии» (СПб., 1912) на Internet Archive; Наполеон — Ж.-Л. Давид, Национальная галерея искусства, Вашингтон (Open Access); Александр I — «Александр I и двенадцатый год» (М., 1911), Библиотека Конгресса, Всемирная цифровая библиотека | общественное достояние по возрасту (у листа 1912 г. на Internet Archive своей строки прав нет); «The Library of Congress is unaware of any copyright or other restrictions in the World Digital Library Collection» |
| Четыре листа в Торжке (`src/field3d/torzhok/beham1.jpg` … `beham4.jpg`) | Ханс Зебальд Бехам, «Блудный сын», ок. 1540. The Cleveland Museum of Art, 1969.278.1–4, [музейные записи и файлы](../data/research/rights/torzhok_prints.json) | CC0 1.0, открытая коллекция музея. В сцене добавлен тон бумаги. |
| Картины дома Ивана Морозова (`chrono/src/data/eras/timemachine/prechistenka/*.webp`, 9) | «Ночное кафе» — Художественная галерея Йельского университета; «Мадам Сезанн в оранжерее» — Метрополитен-музей (Open Access); семь таблиц — издания 1908—1920 гг. на Internet Archive (Gazette des Beaux-Arts, Art et Décoration, книги Ю. Мейер-Грефе) | общественное достояние и CC0; подробно — `data/research/rights/house_pictures.json` |
| Подробные головы людей вблизи (`chrono/src/field3d/room/heads.generated.json`, `faces.generated.json`; `tools/gen_heads.py`) | [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data), `3dobjs/base.obj` (сетка и её развёртка) и цели черт лица. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier | [CC0 1.0](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md), раздел C |
| Кожа подробных голов (`chrono/src/field3d/room/skin/tone.webp`, `bump.webp`; `tools/gen_skin.py`) | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html), MargaretToigo, «Light Skin Male Freckles», цвет: взяты только мелкие перепады тона и рельеф, тон человека остаётся своим. Карта взята из `courier/camp.glb` полосы G (Astra) | CC0 1.0, указана у позиции пакета |
| Живое тело (`chrono/src/field3d/living/body.bin`; `chrono/tools/living/body.mjs`, `pack.mjs`) | [MakeHuman, HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data): `3dobjs/base.obj`, `rigs/default.mhskel`, `default_weights.mhw`, цели сложения из `targets/macrodetails`. Manuel Bastioni, Data Collection AB, Joel Palmius, Jonas Hauquier. Одежда, её складки, свои 57 костей и упрощённые сетки сделаны в проекте | CC0 1.0, графические данные; код MakeHuman не включён |
| Кожа кистей живого тела (`chrono/src/field3d/living/hands.webp`, `hands-n.webp`; `chrono/tools/living/hands.py`) | [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html): MargaretToigo (Light Skin Male Freckles, цвет), Mindfront (Aksel, нормали) | CC0 1.0 |
| Движения живого тела (`chrono/src/field3d/living/motion.bin`; `chrono/tools/living/motion.mjs`): отрывки записей 137_28, 40_10, 40_11, 80_22, 79_28, 80_17, 79_14, 80_04, 113_02, 81_01, 81_18, 36_11 | [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu), перевод в BVH — B. Hahne (cgspeed), взяты из [зеркала](https://github.com/una-dinosauria/cmu-mocap). Переложены на наше тело; кисти и пальцы, шапка, взгляд сделаны в проекте | Свободно для исследовательских и коммерческих проектов (READMEFIRST.txt перевода; Hahne своих условий не добавляет). Просьба авторов о благодарности: «The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.» |
| Походка людей на Цепном мосту (`chrono/src/duel/sleigh/walks.bin`; `chrono/tools/duel/walks.mjs`): отрывки записей 16_32, 16_34, 35_01, 07_01 | [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu), перевод в BVH — B. Hahne (cgspeed), взяты из [зеркала](https://github.com/una-dinosauria/cmu-mocap). Переложены на наше тело; кисти и пальцы, шапка, взгляд сделаны в проекте | Свободно для исследовательских и коммерческих проектов (READMEFIRST.txt перевода; Hahne своих условий не добавляет). Просьба авторов о благодарности: «The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.» |
| Кучер, полость, рукава шубы, упряжь, хвост коня на Цепном мосту (`chrono/src/duel/sleigh/near.bin`, `tail.ts`; `chrono/tools/duel/{coachman,rug,wear}.py`) | Сделаны в проекте: формы и расчёт ткани в Blender, чужих моделей и картинок нет. Описания одежды: J. G. Kohl, Russia, London 1842; Th. Gautier, Voyage en Russie | Своё |
| Данзас у Цепного моста (`chrono/src/duel/sleigh/danzas.bin`, `danzas-skin.webp`; `chrono/tools/duel/danzas/*`) | Тело, голова и её формы: [MakeHuman](https://github.com/makehumancommunity/makehuman). Кожа: [MakeHuman Skins 02](https://static.makehumancommunity.org/assets/assetpacks/skins02.html), MargaretToigo («Light Skin Male Freckles»), перекрашена: мороз, бритьё, брови. Одежда, фуражка, усы, перевязь, сапоги и расчёт ткани сделаны в проекте. Облик сверен с карандашным портретом 1836 года (Всероссийский музей А. С. Пушкина); самого портрета в проекте нет | CC0 1.0; остальное своё |

Каждое изображение — с учреждением, страницей предмета, строкой прав словами учреждения, оригиналом и местом, где оно стоит, — в
реестре `data/research/rights/REGISTRY.md` (пишет `tools/rights_registry.py`; тест `chrono/tests/rights-registry.test.ts`
проверяет, что в реестре есть каждый файл изображения сборки). Справочный пакет 1812 года (`data/research/refs/1812/`) на страницу
не попадает и указан в реестре отдельно.

**Открытый вопрос до коммерческого выпуска.** Три таблицы Минара взяты из пакета под GPL. Сами числа принадлежат карте 1869 года,
но чтобы у продукта для продажи не было зависимости от лицензии оцифровки, таблицу стоит снять с карты заново (скан карты —
общественное достояние) и сверить с нынешней. До тех пор источник назван в библиографии пакета и в `data/research/v38/README.md`.

## Звук
- **Песня сцены «Ходынское поле, 1896»** (`docs/audio/khodynka-1896/`): ноты и слова — Е. Э. Линёва, 1905, № 19 и № 23, общественное достояние; голоса —
  RHVoice 1.8 (О. Яковлева), «Aleksandr», «Anna», «Elena», «Irina», LGPL-2.1+; пение — WORLD (pyworld, MIT); гармонь и гул синтезированы нами.
- **«Последний нынешний денёчек»**, Нью-Йорк, 18 мая 1922 г., Victor 73532: Library of Congress, National Jukebox; общественное достояние в США по сроку.
- **Общий набор живых звуков** (`docs/audio/foley/`): 44 записи с микрофона с archive.org, все в общественном достоянии (Public Domain Mark) или CC0. Кто записал, страница, права
  и что из записи взято — `data/research/rights/sounds.json` и `docs/audio/foley/LICENSE.txt`; нарезка — `chrono/tools/foley.py`; проверка — `tests/foley.test.ts`.
- Полный текст — `docs/audio/khodynka-1896/LICENSE.txt`. Правила для следующих сцен — `chrono/SOUND.md`.

## Только для сборки и проверки (в страницу не попадают)

Vite 8.3.8 (MIT), TypeScript 7.0.2 (Apache-2.0), Vitest 5.1.0 (MIT), Zod 4.6.7 (MIT), `@types/three` 0.187.0 (MIT).

### G-7 · Дорога гонца

* [Parque Eduardo VII, Lisboa, Portugal - Crowd waiting for a parade](https://archive.org/details/aporee_22040_25598), mamuts@gma... (имя в каталоге radio aporee), Лиссабон, 9 марта 2014, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). В `src/field3d/courier/murmur.mp3` и записях проезда использован фрагмент 01:52,00–01:56,32. Переведён в моно, обрезан по частотам, изменены уровень, начало и затухание. Дальний гул людей служит звуковой реконструкцией, слов участников событий в нём нет.
* Грунт дороги, новые деревья, мост, дома, оправа и линзы, рисунок ветра, шагов, колёс и сбруи — собственная работа проекта. Для наблюдателя использован общий набор лиц и материалов ChronoGlobe.
* G-7, шаг 6. Ведро, колодец, ручной барабан, узлы, подводы, следы батареи и звук воды сделаны в проекте. Встречные используют общую геометрию и лица P-17, лес — функции L-106/107. В cavalry.gz упакованы без изменения три прежних GLB гонца, их авторы и условия те же, что у исходников.

### G-7 · Шаг 7. Звук дороги

В `src/field3d/courier/roadside.mp3` собраны фрагменты натурных записей. В `footfalls.wav` первые удары по грунту и настилу. Дорожки обрезаны, отфильтрованы, выровнены по уровню и сведены в моно, 24 кГц. В игре расположение звука задаётся при воспроизведении. Размеры отрезков в отсчётах приведены в `takes.ts`. Прежний гул людей из `murmur.mp3` сохраняет свою отдельную атрибуцию CC BY 3.0 выше.

Собрания USC, Sunset Editorial и Red Library, оцифровка Крейга Смита (Craig Smith), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Дыхание, экипаж и птица взяты прямо из архивов. Остальные фрагменты — из набора V-10, `ab018224`, `docs/audio/foley/LICENSE.txt` и `chrono/SOUND.md`.

- [Red Library Animals Horses 4](https://archive.org/details/Red_Library_Animals_Horses_4) — R23-49 Horse Breathing, R23-54 Horse Carriage in Distance, R22-05 Two Horses on Dirt Road.
- [Red Library Animals Birds](https://archive.org/details/Red_Library_Animals_Birds) — R01-32 Small Bird Echoes in Forest. Вид птицы и точка записи не установлены.
- [Gold Tape 38 Horses](https://archive.org/details/GOLD_TAPE_38_Horses) — G38-05 Horse Walks on Wood Floor, G38-08 Horses Snorting, G38-16 Four Horse Snorts.
- [Red Library Foley Props 1](https://archive.org/details/Red_Library_Foley_Props_1) — R12-62 Bridle and Leather Foley. [Red Library Footsteps 4](https://archive.org/details/Red_Library_Footsteps_4) — R27-40 March on Gravel Road.
- [Red Library Water 2](https://archive.org/details/Red_Library_Water_2) — R27-10 Water Pours into Tub, R27-11 Water Splash Into and Out of Tub, R27-12 Heavy Splashing in Water.
- [Gold Tape 27 Creaks](https://archive.org/details/GOLD_TAPE_27_Creaks) — G27-04 Wood Pulley Creak. [SSE Wood](https://archive.org/details/SSE_Library_WOOD) — деревянная бочка, WOODImpt_Wooden barrel drop, several_CS_USC. Скрип блока и удар бочки служат заменами для ступицы и ведра.

Ветер в пшенице — Frank Schulte, Лонгсдорф, Люксембург, 7 августа 2012. [LongsdorfnordlichKornfeldimWind.mp3](https://archive.org/details/aporee_14377_16731), [Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/), из V-10. Пространство, темп, звучание травы, воды при питье и все привязки к действию — реконструкция. Никакая из этих записей не документирует 1812 год.

Уши, пряди, верхний ремень, дужка, вода, перевязи и завязки выполнены в проекте. Для шерсти использован приём из `codex/torzhok`, 719eecb6, на той же основе G-1. Лица встречных — общий набор проекта P-17.

## «Восток» · 12 апреля 1961 года

В [карточке материалов](briefs/gagarin-1961/shag-2/licences.md) перечислены модели и карты
поверхностей CC0, происхождение облачности и две статичные иллюстрации, созданные для проекта
с OpenAI ImageGen. Начиная с E-3 обе иллюстрации сохранены только как [эскизы](briefs/gagarin-1961/shag-3/sketches/README.md) вне сборки. Для этих двух файлов в [реестре](../data/research/rights/REGISTRY.md) отмечено
право проекта пользоваться результатом согласно [Ownership of content](https://openai.com/policies/terms-of-use/).
Их включение в реестр не устанавливает публичной лицензии. Снимки людей для сверки в сборку не включены.
[Числовая карта рельефа и русел](briefs/gagarin-1961/shag-2/kabina.md) собрана из ETOPO1 и Natural Earth,
public domain. Звуки синтезируются в браузере.

## Натрий и вода

Комната, дерево, стекло и подписи на банках сделаны в проекте (`tools/alkali`, Blender Cycles), чужих картин и моделей нет; картины света
записаны в [реестре](../data/research/rights/REGISTRY.md). Шрифт подписей Cormorant Garamond, SIL OFL 1.1. Звуки: записи библиотек USC, Крейг Смит,
CC0 1.0, поимённо в [описании сцены](src/alkali/README.md); звук самой реакции заменён записью горящего фитиля.

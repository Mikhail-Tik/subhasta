# Щелочные металлы: натрий и вода

**Умение.** Ученик видит, что родня по столбцу ведёт себя одинаково, а ниже по столбцу бурнее, и предсказывает следующий металл раньше опыта.

Адрес: `…/chrono/?all#shchelochnye`. С первого экрана ссылки нет: она открывается уроком «Натрий» в «8 классе» (`?all#8-klass`). Так же стоят «Литий» (`?all#litiy`) и «Калий» (`?all#kalij`, сцена Астры, `briefs/himiya-kalij`); прогноз про рубидий описан в `scenariy.md`.

## Металл это отдельная деталь
Стол, нож, пинцет, чаша и вода общие и не знают, что на них лежит. Новый металл:

1. `src/alkali/<металл>.ts` по образцу `litiy.ts`, вид данных в `metal.ts`: `look` (корка, срез, как темнеет), `temper` (нож, воздух, плавится ли, как плывёт), `why` (окно «Что я вижу»).
2. Карточка `src/znat/<металл>.ts`, см. `src/znat/README.md`.
3. Строка в `METALS` (`index.ts`) и в адресе (`src/main.ts`). Адрес лития: `?all#litiy`. Урок: запись в `klass/lessons.ts` и `klass/scenes.ts`; сетка: `setka/door.ts`, `CARDS` в `setka/index.ts`, `setka/knots.ts`, узел в данных «Карты».
4. Банка со своим словом: строка в `METALS` в `tools/alkali/room.py`, потом `room.py plates ПАПКА --metal litiy --only l-dish-jar,p-cut-jar,l-dish-dish,p-dish-dish,l-mirror,p-mirror` и `pack.py ПАПКА src/alkali/plates/litiy 94` (без `plates.json`: рамки общие).

Чего в `temper` нет, например пламени калия, добавляется своим модулем, а не условием с именем металла в общих файлах (держит `tests/alkali.test.ts`).

## Литий, правда и условность
- Вдвое легче воды, плывёт и ровно шипит, не плавится (180,5 °C), исчезает без вспышки: [Chemguide](https://chemguide.co.uk/inorganic/group1/reacth2o.html), [RSC](https://periodic-table.rsc.org/element/3/lithium). Режется труднее натрия и калия: [RSC Education](https://edu.rsc.org/experiments/reactivity-trends-of-the-alkali-metals/731.article).
- Корка тёмная, это нитрид; в масле литий всплывает, поэтому в банке он наверху: [Стэнфорд](https://ehs-library.stanford.edu/reference/information-alkali-metals). Цвет и угловатость куска сверены по съёмке Скотта Милама (ниже), в сцену из неё ничего не взято.
- Условно: срез темнеет за полминуты, кусочек исчезает за 17 секунд, корка в воде сходит пятнами за первые секунды.

## Как устроено
- **Комната нарисована светом один раз.** `tools/alkali/room.py` строит стол, лампу, полку, банку и чашу в Blender (`pip install bpy`) и снимает их с двух мест: над плиткой (`cut`) и над чашей (`dish`), для экрана лёжа (`l`) и стоя (`p`). `pack.py` кладёт картины в webp со светом под кубическим корнем.
- **`plates.ts`** бросает картины обратно на простые белые формы. Из своего места видно ровно то, что нарисовано, а шаг в сторону даёт верный сдвиг ближнего относительно дальнего.
- **Живое рисует страница:** `hero.ts` (натрий, пинцет, нож, капля масла, шарик), `pool.ts` и `water.ts` (волна, преломление, зеркало, свет на дне), `fizz.ts` (пузырьки, пар). Отражения берутся из той же комнаты (`air-*.webp`).
- **`film.ts`** смотрит на всё через плёнку Blender AgX (`lut.webp`, пишет `lut.py`), поэтому страница и рендер одного цвета.
- **`score.ts`** ведёт опыт, страницы не знает. **`pose.ts`** ставит вещи по местам.

Перерисовать комнату: `wood.py /tmp/a`, `room.py plates ПАПКА`, `pack.py ПАПКА src/alkali/plates 94`. На четырёх ядрах около часа.

## Правда и условность
- Натрий легче воды и плавится при 98 °C, поэтому собирается в шарик и бегает; обычно не горит, но может вспыхнуть, если застрянет у стенки: [RSC Education](https://edu.rsc.org/experiments/reactivity-trends-of-the-alkali-metals/731.article), [Chemguide](https://chemguide.co.uk/14to16/pt/group1.html).
- Мягкий, тускнеет на срезе, хранится под маслом: там же.
- Срез темнеет быстрее, чем на самом деле. Опыт в тот самый день Менделееву не приписан: на экране стоит «Реконструкция опыта».
- Количеств и рецепта нет. Строка «Дома не повторяют» видна всё время.

## Как выглядит настоящий натрий
Смотрели для сверки, в сцену ничего из этих съёмок не взято:

- [Sodium metal is soft and squishy](https://archive.org/details/youtube-bej9ECbaKuw), NileRed, 2021: корка гладкая, как воск, кремовая, снизу охристая; где её стёрли, проступает серо-лиловый металл; срез широкий, серебристый с тёплым оттенком, полосами от ножа.
- [Alkali Metals Reacting with Water](https://archive.org/details/youtube-jI__JY7pqOM), Scott Milam, 2015: край ломтика яркий, рваный; рядом литий и калий.
- [periodictable.com](https://periodictable.com/Elements/011/index.html): «In air they turn white in seconds». [Chem LibreTexts](https://chem.libretexts.org/Ancillary_Materials/Demos_Techniques_and_Experiments/Chemical_Safety/Reagent_Specific_Hazards/Sodium): от яркого металла к матово-белому.

Срез в сцене белеет примерно за девять секунд. В сухой комнате бывает медленнее, во влажной быстрее.

## Звук
Только настоящие записи, склеены `tools/alkali/reel.py`. Все из библиотек USC, Крейг Смит, CC0 1.0:

| Что слышно | Запись |
| --- | --- |
| Нож входит | [R26-30, Sword Stabs or Scrapes](https://archive.org/details/Red_Library_Weapons_Swords) |
| Нож касается плитки | [R19-36, Chopping with Knife](https://archive.org/details/Red_Library_Foley_Props_2) |
| Капля и ломтик в воду | [R01-18, Animal Drinks Dripping Water Close Up](https://archive.org/details/Red_Library_Water_1) |
| Шипение | [FIRESizz, Fuse burning](https://archive.org/details/SSE_Library_FIRE), замена звука самой реакции |
| Бульканье, последний хлопок | [R23-30, Water Bubbling](https://archive.org/details/Red_Library_Water_2) |
| Пинцет, огонь лампы | из ленты «Галлия» (`src/gallium/audio.ts`) |

## Проверки
`npx vitest run tests/alkali.test.ts`. Для съёмки по кадрам: `?all&capture=1#shchelochnye`, дальше `window.__alkali.tick(1 / 60)`.

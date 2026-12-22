# BOARD.md — доска задач ChronoGlobe до 8 января 2027

Как пользоваться — в `AGENTS.md`. Коротко: взять задачу = вписать `owner`, `branch`, дату UTC и `status: claimed`,
закоммитить и запушить в `main` до начала кода; менять только файлы задачи; после слияния — `status: done` и хеш.

Статусы: `open` (свободна) · `claimed` (взята) · `done` (в `main`) · `blocked` (ждёт решения; кто и что — в `note`).
Идентификатор = буква полосы + номер. Приоритет: **P0** — ломает показ или ставит под сомнение факт или права;
**P1** — видимое качество; **P2** — шлифовка.

**Главное правило файлов.** У каждой полосы свои файлы (ниже). Задача перечисляет точные файлы; чужой файл в задаче
можно, если ни одна **взятая** задача его не перечисляет. Перед тем как взять задачу, проверить это по доске.
`chrono/src/main.ts`, `chrono/src/field3d/view.ts` и `chrono/src/field3d/room/people.ts` — общие: их правит
только одна взятая задача за раз.

**Ориентир автора проекта (22 дек):** масштаб, качество и детализация; мир живой, плавный, интерактивный, у зрителя
свобода действий; всё растёт синхронно, без перекосов: каждое место (глобус, поле сражения, город, сцена 1:1) доводится
до одной планки качества, а не одно место до блеска. Планка и оценка каждого места — в `AUDIT.md` (раздел «Планка»).

**Тесты своей полосы** каждая полоса пишет в своих файлах `chrono/tests/<тема>.test.ts`; общие настройки тестов — полоса D.

---

## Полоса A — Вид на экране (вёрстка, панели, типографика)
Владелец: поток Claude «Вид ChronoGlobe на большом экране».
Файлы: `chrono/src/ui/**` (кроме `ui/room.ts`, `ui/roomdoor.ts`, `ui/about.ts`, `ui/source.ts`), все `*.css` в
`chrono/src/**`, `chrono/src/globe/labels.ts`, `chrono/src/globe/personcard.*`, `chrono/src/globe/pins.ts`,
`chrono/index.html`, `chrono/src/brand.ts`.

### A-0 Проход вида на 1920 / 2560 / 1366 / 390 по пути 1789–1815
- status: claimed
- owner: Claude · поток «Вид ChronoGlobe на большом экране» · 2026-12-22 UTC
- branch: `claude/A-0-look` (каждый проход — своя ветка от `main`, слияние перемоткой)
- files: файлы полосы A
- note: 21–22 дек в `main`: лента времени, панели, поле, города на земле, «Картины», ноутбук 1366–1760, телефон 390.
  До доски проход задел и чужие файлы — `chrono/src/field3d/room/room.css` (блок для широкого экрана в конце),
  `chrono/src/core/pictures.ts` (`labelName`, `makerOf`), `chrono/src/main.ts` (`timePins`); дальше только файлы полосы A.
- accept: нет наложений, обрезанных строк и сбоев раскладки на 1920×1080, 2560×1440, 1366×768, 390×844; снимки до и после.

---

## Полоса B — Места 1812 года: содержание сцен 1:1, городов и полей
Владелец: поток Claude «Погружение в сцены 1812 года».
Файлы: `chrono/src/data/eras/timemachine/**`, `chrono/src/field3d/room/shapes/**`, `field3d/room/russian.ts`,
`field3d/room/architecture.ts`, `field3d/room/baroque.ts`, `field3d/room/streets.ts`, `field3d/room/props.ts`,
`chrono/src/field3d/capitals/**`, данные полей (`field3d/fielddata.ts`, `ground.ts`, `plan1812.ts`, `landmarks.ts`,
`persons.ts`, `lesson.ts`, `narrator.ts`, `works.ts`, `when.ts`, `manifest.ts`), `chrono/src/types/sandbox.ts`
(схема — только с одобрения автора), исследования сцен `data/research/*-1812/`.

### B-0 Следующие сцены 1:1 кампании 1812 года (Тарутино или Малоярославец)
- status: claimed
- owner: Claude · поток «Погружение в сцены 1812 года»
- branch: своя (см. `STATE.md`)
- files: файлы полосы B
- accept: сцена по схеме 2.10 с подлётом, посадкой, предметами в руках и квестом; проверки и `npm run walk` чистые.

---

## Полоса L — Живой мир: свет, вода, огонь, дым, погода, день и ночь, движение людей и войск
Владелец: внешний чат **codex-opus**. Самостоятельная полоса с измеримыми критериями.
Файлы: `field3d/room/atmosphere.ts`, `field3d/room/fabric.ts`, `field3d/room/nature.ts`, `field3d/room/sound.ts`,
`chrono/src/field3d/{blaze,fire,smoke,rain,sunshadow,post,trees,horizon,crowd,army,drill,life,materials}.ts`,
`chrono/src/field3d/shared/{citizens,lanterns,procession,soundscape}.ts`, `chrono/src/globe/{shaders,glow,air}.ts`,
`field3d/room/people.ts` (общий: движение и пластика — L, новые типы одежды — B).
Правила: всё видимое — функция времени `t` (перемотка даёт тот же кадр); кадр до 16,6 мс и до 120 вызовов отрисовки;
погода и температура — по дневным записям исследовательской базы с датой и источником (`CLAUDE.md` §8), без выдумок.

### L-0 Короткий аудит живого мира (только чтение), затем первые задачи
- status: claimed
- owner: codex-opus · 2026-12-22 UTC
- branch: `codex-opus/L-0-living-audit`
- files: `audit/codex-opus.md` (дописать раздел L-0 к аудиту D-0; код не менять в этой задаче)
- accept: по каждому месту (глобус, поля сражений, города, каждая сцена 1:1) — что уже живое, что застыло, что дёргается;
  находки P0/P1/P2 с файлом:строкой и критерием; предложенные задачи L-N дописаны в эту полосу.

### L-1 Вода живёт везде одинаково
- status: open
- files: `field3d/room/nature.ts`, `globe/shaders.ts`, `field3d/horizon.ts`
- accept: реки и море в сценах 1:1 (Днепр в Киеве, Москва-река), на полях и на глобусе — с движением и отражением неба;
  одинаковая модель воды во всех движках; детерминизм по `t`; бюджет кадра не превышен.

### L-2 Огонь и дым одной системой
- status: open
- files: `field3d/blaze.ts`, `field3d/fire.ts`, `field3d/smoke.ts`, `field3d/room/atmosphere.ts`
- accept: пожар Москвы (сцена «Петровский дворец»), пороховой дым на полях и печной дым в деревнях — одна система частиц
  с ветром; дым не «картонный», огонь светит на окружение; детерминизм по `t`.

### L-3 Погода и небо по дате
- status: open
- files: `field3d/room/atmosphere.ts`, `field3d/rain.ts`, `globe/air.ts`
- accept: облачность, дождь и снег, ветер в каждой сцене и на поле берутся из дневных записей базы (дата и источник);
  зима отступления (Красный, Березина) — со снегом и морозной дымкой; без записи — пометка «реконструкция».

### L-4 Люди и войска в движении
- status: open
- files: `field3d/room/people.ts` (общий), `field3d/crowd.ts`, `field3d/army.ts`, `field3d/drill.ts`, `field3d/life.ts`
- accept: фигуры не стоят манекенами: походка, повороты, работа рук; колонны на полях идут строем, без рывков и
  проскальзывания ног; переходы поз плавные; 60 кадров на эталоне.

### L-5 Свет суток одинаков во всех движках
- status: open
- files: `field3d/sunshadow.ts`, `field3d/post.ts`, `field3d/room/fabric.ts`, `globe/shaders.ts`
- accept: час сцены даёт одно солнце, тени и цвет неба на глобусе, на поле и в сцене 1:1; сумерки Филей и утро
  Петровского дворца читаются; снимки до и после.

---

## Полоса F — Свобода действий и общий каркас мест
Владелец: внешний чат **codex-fable**. Цель — чтобы каждое место давало зрителю одно и то же: свободный полёт и ходьбу,
предметы в руки, людей рядом, плавный переход глобус → город → сцена → обратно.
Файлы: `field3d/room/{index,camera,arrival,ui,layers}.ts`, `chrono/src/field3d/shared/{walk,finish,frameGate}.ts`,
`chrono/src/field3d/pilot/**`, `chrono/src/field3d/{cityVisit,scene,sight,common}.ts`, `chrono/src/globe/stage.ts`,
`chrono/src/ui/room.ts`, `chrono/src/ui/roomdoor.ts`, `field3d/view.ts` (общий), `main.ts` (общий: маршруты и переходы).

### F-0 Короткий аудит свободы действий и каркаса (только чтение), затем первые задачи
- status: claimed
- owner: codex-fable · 2026-12-22 UTC
- branch: `codex-fable/F-0-audit`
- files: `audit/codex-fable.md` (новый файл; код не менять в этой задаче)
- accept: сколько разных движков мест есть (глобус, поле `field3d/view.ts`, города `capitals`, пилот Парижа `pilot`,
  сцены 1:1 `room`), что каждый умеет (полёт, ходьба, предметы, люди, переходы), где перекосы; план одного каркаса по шагам;
  находки P0/P1/P2 с файлом:строкой; задачи F-N дописаны в эту полосу.

### F-1 P0 Сбой при входе в сцену 1:1 или в пилот Парижа оставляет чёрный экран
- status: open
- files: `field3d/room/index.ts`, `field3d/pilot/index.ts`, `main.ts` (общий)
- evidence: `room/index.ts:76-87`, `pilot/index.ts:71-82` прячут корень глобуса и переносят холст без отката;
  строка ошибки пишется в спрятанный корень; «Глобус» не возвращает (`main.ts:1110`).
- accept: исключение при сборке любой сцены возвращает глобус с понятной строкой; тест, который собирает каждую
  зарегистрированную сцену (`ROOM_SCENES`) без ошибки.

### F-2 P1 Быстрое открытие двух сцен подряд
- status: open
- files: `main.ts` (общий), `ui/roomdoor.ts`
- evidence: `main.ts:360-393` — фигуры первой сцены остаются на поле; `history.replaceState` без защиты
  (`room/index.ts:419`, `pilot/index.ts:119`).
- accept: тест с двумя открытиями подряд; токен последовательности у каждой загрузки.

### F-3 Свободный полёт и ходьба во всех местах
- status: open
- files: `field3d/shared/walk.ts`, `field3d/room/camera.ts`, `field3d/pilot/camera.ts`, `field3d/view.ts` (общий)
- accept: клавиша F и ходьба по клику одинаково работают на поле сражения, в городе, в пилоте и в сцене 1:1;
  управление описано одной подсказкой; на телефоне — касание и два пальца.

### F-4 Предметы в руки везде: «Наблюдать → Взять в руки → Покрутить → Применить»
- status: open
- files: `field3d/room/ui.ts`, `field3d/sight.ts`, `field3d/view.ts` (общий)
- accept: предметы на полях и в городах берутся так же, как в сценах 1:1; у каждого — 2–3 предложения и «Источник +».

### F-5 Переходы глобус → город → сцена → обратно без чёрных кадров
- status: open
- files: `globe/stage.ts`, `field3d/room/arrival.ts`, `field3d/cityVisit.ts`, `main.ts` (общий)
- accept: каждый переход — кривая с подъёмом посередине (`CLAUDE.md` §3), без резких прыжков камеры и чёрных кадров;
  запись экрана каждого перехода на 1920.

---

## Полоса C — Тексты, источники, права на изображения
Свободна для нового потока Claude (codex-fable заканчивает C-1 и переходит в полосу F).
Файлы: `data/research/**` (кроме исследований сцен 1:1), `tools/gen_*.py`, `tools/wire_pics_1812.py`,
`tools/rights_registry.py`, сгенерированные `chrono/src/data/eras/1812/*` (только через генераторы),
`chrono/src/data/eras/1812/vectors.json` (писан руками), `chrono/src/core/whitelist.ts`, `chrono/src/core/validate.ts`,
`chrono/src/ui/about.ts`, `chrono/src/ui/source.ts`, `chrono/LICENSES.md`, `chrono/licenses/**`.
Находки: `audit/codex-fable.md` (F-01 … F-23) и `audit/2026-12-22/content.md`. Задачи C-2 … C-10 — по предложению codex-fable.

### C-0 Аудит текстов, данных, источников и прав (только чтение)
- status: done · `9ded887`
- owner: codex-fable · 2026-12-22 UTC
- branch: `codex-fable/C-0-audit`
- note: `audit/codex-fable.md` — 23 находки (4 P0, 11 P1, 8 P2).

### C-1 Связь «Тарутино → Малоярославец» без источника
- status: done · `959829d` (сборка — `830c340`)
- owner: codex-fable · 2026-12-22 UTC
- branch: `codex-fable/C-1-tarutino-link`
- files: `data/research/v70/epoch_1789_1815.json`, `chrono/src/data/eras/1812/epoch.generated.json` (через генератор),
  `chrono/src/data/eras/1812/chapters/06-maloyaroslavets.json` (тот же генератор `tools/gen_frame_1812.py` вписывает переход
  в «причины и следствия» главы, куда он ведёт; добавлено codex-fable 22 дек 2026)
- note: после C-1 codex-fable переходит в полосу F («Свобода действий и общий каркас»), начиная с F-0.
- accept: у связи есть запись библиотеки и место в издании (V или S) — или связь снята; `npx vitest run` зелёный.

### C-2 P0 Служебные заметки и латиница на экране (находки codex-fable F-01, F-02)
- status: open
- files: `tools/gen_depth_1812.py`, `tools/gen_lessons_1812.py`, `data/research/v40/**`, сгенерированные `chronicle`,
  `people`, `equipment`, `battles`, `lessons`; новый тест-сторож `chrono/tests/screen-text.test.ts`
- evidence: `chronicle.generated.json:440` «Формула продукта — … (решение автора проекта)»; коды FN_CG12, FN_TL_EN;
  «в статье не указано», «Not in the article», «Fiodoroivskoy», «Pulutsk».
- accept: тест-сторож ищет служебные слова и латиницу в экранных полях и падает; ни одной такой строки.

### C-3 P0 Подписи рамки эпохи (находки codex-fable F-03, F-05, F-12 — текст)
- status: open
- files: `data/research/v54/**`, `data/research/v70/epoch_1789_1815.json`, `tools/gen_frame_1812.py`
- evidence: «Год спустя» открывает Аустерлиц после Ульма и Трафальгара (`p1-austerlitz.generated.json:113`);
  Чёртов мост датирован днём взятия Сен-Готарда; грамматика в переходах «привело к».
- accept: подписи верны при любом порядке показа; переходы читаются без ошибок.

### C-4 P0 Золотые линии русских армий: отметка U и неверные дни (находки codex-fable F-04)
- status: open
- files: `chrono/src/data/eras/1812/vectors.json`
- evidence: восемь линий с U («ждёт сверки», `vectors.json:222` и др.); Чичагов в Минске 26 октября; обе армии у Смоленска 16 августа.
- accept: каждая линия — с изданием и страницей (V или S), дни по источнику; `checkEra` в режиме выпуска без ошибок по линиям.

### C-5 P1 Биографии (находки codex-fable F-06, F-07, F-08)
- status: open
- accept: ошибки исправлены; даты с пометой стиля; у шести лиц из экзаменационных списков есть карточка, у героев 1812 года — биография.

### C-6 P1 Русское оружие и мундиры на полках (находки codex-fable F-09)
- status: open
- accept: полки «Оружие», «Мундиры», «Рода войск» показывают обе стороны и говорят по-русски.

### C-7 P1 Фазы Бородина и Малоярославца (находки codex-fable F-10, F-11)
- status: open
- accept: хронология Бородина без повторов и противоречий; Малоярославец с Сеславиным и приказом Дохтурову по источнику.

### C-8 P1 Места в издании и библиотека источников (находки codex-fable F-14, F-22)
- status: open
- accept: 99 пустых ссылок заполнены или сняты; годы и виды источников верны, двойных записей нет.

### C-9 P1 Реестр прав и `LICENSES.md` (находки codex-fable F-15)
- status: open
- accept: реестр покрывает все изображения сборки (сейчас не хватает восьми); `LICENSES.md` называет картины.

### C-10 P1 Правило трёх в главах 1812 года (находки codex-fable F-13)
- status: open
- files: `data/research/v39/synchrony_1812.json`, `tools/gen_synchrony_1812.py`, тест выпуска картриджа 1812 года
- evidence: `checkEra` в режиме выпуска — 42 пробела правила трёх; тест выпуска картриджа 1812 года не запускается.
- accept: тест выпуска проходит; таблица покрытия в отчёте.

### C-11 P0 Решение автора проекта о правах на изображения
- status: blocked
- note: нужно слово автора: считать ли «No Copyright – United States» (Brown, 26 картин) и права Библиотеки Конгресса (34)
  достаточными; четыре портрета из Эрмитажа через книгу 1912 года — без записи `permission`; «О проекте» (`ui/about.ts:72`)
  обещает только общественное достояние, CC0, CC BY, CC BY-SA.
- accept: формулировка в «О проекте» совпадает с реестром после решения.

### C-12 P1 Подписи картин и цитаты без издания
- status: open
- files: `data/research/v70/spec_1812.json`, `data/research/v70/build_pics_spec.py`, источники цитат в `data/research/v54/`
- evidence: картина Трафальгара подписана «Robert Burns, 1759–1796»; 21 подпись с английскими датами; в главе «Тарутино»
  две голландские гравюры 1813 года; цитата в Гольф-Жуане по туристической странице, 29-й бюллетень «на сайте фонда».
- accept: подпись — автор, год, собрание, лицензия по-русски; цитата — издание и страница или цитата снята.

### C-13 P1 Квизы: ноль в 16 главах
- status: open
- accept: в каждой главе пути 1789–1815 — 1–3 вопроса «Ставка главнокомандующего» с действительным ходом событий после
  неверного выбора (`CLAUDE.md` §8), с источником.

### C-14 P2 Шлифовка текстов (находки codex-fable F-16 … F-21, F-23)
- status: open
- accept: одна задача после P0 и P1.

---

## Полоса D — Скорость, надёжность, сборка
Свободна для нового потока Claude (codex-opus заканчивает D-0 и переходит в полосу L).
Файлы: `chrono/vite.config.ts`, `chrono/tools/**`, общие настройки тестов, `chrono/src/core/**` (кроме `whitelist.ts`,
`validate.ts`), `chrono/src/globe/earth.ts`, `chrono/src/field3d/shared/quality.ts`, `field3d/room/{textures,surfaces,texworker}.ts`,
`chrono/src/core/pictures.ts`. Подробности находок — `audit/2026-12-22/code.md`.
Не трогать парольный доступ (`.github/workflows/`, `tools/lock_site.js`) и видимость репозитория без слова автора.

### D-0 Аудит скорости и кода (только чтение)
- status: claimed
- owner: codex-opus · 2026-12-22 UTC
- branch: `codex-opus/D-0-audit`
- files: `audit/codex-opus.md` (новый файл; код не менять)
- note: после D-0 codex-opus переходит в полосу L («Живой мир»), начиная с L-0. Находки D-0 становятся задачами полосы D.
- accept: находки P0/P1/P2 с замерами; каждая — с файлом:строкой и критерием.

### D-1 P0 Пуш в `main` ломает уже открытую вкладку показа
- status: open
- files: `chrono/tools/pack.mjs`
- evidence: `tools/pack.mjs:46,51` удаляет старые файлы с хешем (`assets/`, `era/`, `world/`), а сайт пересобирается
  на каждый пуш; открытая вкладка получает 404 на следующей сцене.
- accept: старые файлы с хешем остаются (чистка по возрасту), сборка помечена, вкладка предлагает обновиться.

### D-2 P1 Отказ сети запоминается навсегда
- status: open
- files: `globe/earth.ts`, `core/pictures.ts`, `core/scenes.ts`, `field3d/room/surfaces.ts`, `main.ts` (общий: чтение ядра эпохи)
- evidence: `earth.ts:318` (`fine.json`), `earth.ts:335` (тайлы уровня 1), `pictures.ts:38`, `scenes.ts:46`;
  у рабочего текстур нет `onerror` (`surfaces.ts:21`). Замер codex-opus: обрыв на 6 с — 13 плиток не вернулись до конца сеанса;
  ядро эпохи, потерянное один раз, не перечитывается (`main.ts:1324`, `main.ts:1331`).
- accept: повтор с паузой; тест с отказом и последующим успехом.

### D-3 P1 Рисование без остановки и подписи, пересобираемые каждый кадр
- status: open
- files: `field3d/view.ts` (общий), `globe/field.ts`, `field3d/room/index.ts`
- evidence: `view.ts:715` и `room/index.ts:673` рисуют всегда, нет потолка для экранов 120 Гц; SVG подписей через
  `innerHTML` каждый кадр движения (`view.ts:1374`, `globe/field.ts:252`).
- accept: в покое кадр не рисуется; на 120 Гц — не чаще 60; подписи правятся по месту; замер до и после.

### D-4 P1 Память GPU на резком разрешении
- status: open
- files: `field3d/post.ts`, `field3d/shared/quality.ts`
- evidence: полуплавающая цель с 4× MSAA (`post.ts:105`) плюс цели глобуса ≈ 90 МБ; оценка — больше 430 МБ на 1440p.
- accept: замер памяти GPU на 1920 и 2560; потеря контекста не воспроизводится за 20 минут прогона.

### D-5 P1 Вес первой загрузки и сцен
- status: open
- files: `chrono/vite.config.ts`, `chrono/tools/pack.mjs`
- evidence: первый экран ≈ 1456 КБ при бюджете 1500 КБ; часть `timescenes` 667 КБ, и любая сцена тянет все 17.
- accept: каждая сцена — своя часть; первый экран ≤ 1200 КБ; бюджет проверяется в `npm run check`.

### D-6 P1 Сайт собран вручную и не связан с исходником
- status: open
- files: `chrono/tools/pack.mjs`, новый файл версии сборки
- accept: в сборке записан коммит исходника; проверка, что `docs/chrono` собран из текущего `chrono/src`.

### D-7 Решение автора: пароль на сайте не прячет содержание
- status: blocked
- note: `docs/` открыт в публичном репозитории (`pages.yml:28-29`); каждый деплой заново шифрует все файлы
  (`lock_site.js:74`), и посетитель скачивает всё снова. Менять — только по слову автора проекта.

### D-8 P1 Вход на поле и в сцену замораживает страницу
- status: open
- files: `field3d/view.ts` (общий), `field3d/room/index.ts`, `field3d/pilot/index.ts`
- evidence: `audit/codex-opus.md` п. 2 — самая долгая задача главного потока: Бородино 7,7 с, Москва 5,1 с, «Петровский дворец» 3,4 с
  (облако без видеокарты). Шейдеры собираются на первом кадре, `compileAsync` не вызывается; `load()` (`view.ts:299`) — 2,3 с одним куском.
- accept: вне сборки шейдеров нет задачи длиннее 200 мс; строка загрузки движется; проверки детерминизма в `measure.mjs` зелёные.

### D-9 P1 Экран 30 и 50 Гц теряет резкость
- status: open
- files: `globe/stage.ts`, `field3d/shared/quality.ts`, новый тест `chrono/tests/pace.test.ts`
- evidence: `audit/codex-opus.md` п. 3 — `stage.ts:639`: ровные 30 Гц дают разрешение 0,55 через 4 с; при 50 Гц после просадки оно не
  возвращается; `quality.ts:57-58`: «медленно» — всё дольше 18 мс.
- accept: ровные 24, 30, 50 и 60 Гц держат разрешение 1; пропуск каждого второго кадра его снижает; после просадки оно возвращается.

### D-10 P1 Проверка каждого пуша в `main`
- status: blocked
- files: новый файл `.github/workflows/chrono-check.yml` (`pages.yml` и пароль не трогать)
- note: нужно «да» автора проекта: `AGENTS.md` закрывает эту папку. Сейчас пуш публикуется без типов и тестов (`pages.yml:5-6`).
- accept: пуш с ошибкой типов или тестов даёт красную отметку у коммита.

### D-11 P1 Скорость кадра на машине показа
- status: blocked
- note: нужен ноутбук показа у автора проекта; в облаке видеокарты нет, бюджет 16,6 мс не подтверждён ни одним замером.
- accept: в `STATE.md` записаны медиана и 95-й процентиль кадра на 1920×1080 и 2560×1440: глобус, фильм Бородина, Москва,
  «Петровский дворец».

### D-12 P2 Первый экран без чёрной паузы
- status: open
- files: `chrono/tools/pack.mjs`, `chrono/index.html` (полоса A)
- evidence: `audit/codex-opus.md` п. 7 — до скрипта страница пуста 0,8 с на 10 Мбит/с и 2,4 с на 3; чтение идёт по цепочке.
- accept: имя продукта и линия загрузки — в самой странице; ядро, реки и `globe/0.jpg` запрошены вместе со скриптом.

### D-13 P2 `walk` и `measure` по частям
- status: open
- files: `chrono/tools/demo-walk.mjs`, `chrono/tools/measure.mjs`
- evidence: `audit/codex-opus.md` п. 8 — `measure` за 25 мин не дошёл до конца и потерял все строки; `walk` — 4 мин 36 с.
- accept: `--part i/n`; строка печатается сразу после замера; части вместе проверяют то же, что целое, пороги прежние.

### D-14 P2 Тесты без порога по часам
- status: open
- files: `chrono/tests/textures.test.ts`, `chrono/tests/architecture.test.ts`, `chrono/tests/city.test.ts`
- evidence: `textures.test.ts:27`, `architecture.test.ts:172` — 2500 мс при замере 1319 мс; `city.test.ts:44` — 15 000 мс.
- accept: порог считается от эталонной работы в том же прогоне; замедление вчетверо тест ловит.

### D-15 P2 Лишний вес
- status: open
- files: `chrono/tools/pack.mjs`, `globe/earth.ts`, `chrono/vite.config.ts`
- evidence: `audit/codex-opus.md` п. 11 — `globe/2/` не читается, но занимает 4 из 185 файлов превью; `closeTiles` не вызывается
  (`earth.ts:42`); шесть портретов вшиты в `reading` текстом (`vite.config.ts:96`).
- accept: превью ≤ 176 файлов, `reading` ≤ 60 КБ, портреты — файлами рядом.

---

## Полоса Z — Аудит, доска и общие правила
Владелец: поток Claude «Полный аудит и общая доска задач».
Файлы: `AGENTS.md`, `BOARD.md` (структура), `AUDIT.md`, `audit/2026-12-22/**`.

### Z-1 Общие правила и доска
- status: done
- note: 27e17b5.

### Z-2 Полный аудит, планка качества для всех мест и перестройка доски
- status: claimed
- owner: Claude · поток «Полный аудит и общая доска задач»
- branch: `claude/Z-2-audit`
- files: `AUDIT.md`, `BOARD.md`, `audit/2026-12-22/**`
- accept: `AUDIT.md` с планкой качества и оценкой каждого места, находки P0/P1/P2 с доказательствами; задачи разложены по полосам.

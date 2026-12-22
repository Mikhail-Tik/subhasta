<!-- Сырые находки агента аудита текстов и источников, 22 дек 2026. Сводка и приоритеты — в /AUDIT.md и /BOARD.md. -->

# ChronoGlobe — content, sources, image rights, text quality (audit, read-only)

Date: 22 Dec 2026. Repo state: `27e17b5` (main). Area: `chrono/src/data/eras/1812/`, `chrono/src/data/eras/timemachine/*1812*.ts`, `data/research/v39–v72`, `docs/img/relief/field/pictures-war-1812.json`, `data/research/rights/`.
Line numbers are for the generated files as they are now. «Origin» names the research file a generator reads; generated files must be fixed through their generator (CLAUDE.md §7).

---

### P0 Borodino's chronicle card shows an internal note: «Формула продукта … решение автора проекта»
- evidence: `chrono/src/data/eras/1812/chronicle.generated.json:440` (id `borodino`, rendered as body text by `chrono/src/ui/room.ts:785`): «…«Наполеон итогами битвы был разочарован» (Музей-панорама). Формула продукта — нравственная и политическая победа русской армии (учебник; решение автора проекта).» Origin: `data/research/v40/raw/forces.json:6147` (`result_ru`).
- fix: rewrite `result_ru` as screen prose, e.g. «По учебнику — нравственная и политическая победа русской армии: план Наполеона разгромить её в генеральном сражении сорван.» Keep the textbook and the owner's decision in provenance only. Regenerate with `tools/gen_depth_1812.py`.
- accept: `grep -n "Формула продукта\|решение автора" chrono/src/data/eras/1812/chronicle*.json chrono/src/data/eras/1812/forces.generated.json` → no hits in `text` or `composition`.

### P0 The 1812 spine breaks at its turning point: no sourced Tarutino → Maloyaroslavets passage, and the map arrow is U
- evidence: `epoch.generated.json` has `led-32` moscow → tarutino and `led-33` (event) maloyaroslavets → berezina. Nothing leaves Tarutino. Chapter `maloyaroslavets` has 0 passages in or out and `fgosMarker.causeEffect: []` (`chapters/06-maloyaroslavets.json`), so its «Экзамен» page has no «Причины и следствия» and no «Выросло из». On the map, `chrono/src/data/eras/1812/vectors.json:222` `ru-to-maloyaroslavets` «К Малоярославцу» has 2 points and provenance `bre-1812` «опорные пункты пути; линия схематична, ждёт сверки», **certainty U**. In the same «Россия в войнах с Францией» thread these steps also have no passage: maloyaroslavets → vyazma, vyazma → berezina, neman → saltanovka, saltanovka → krasnoe-aug, smolensk → shevardino → borodino.
- fix: in `data/research/v70/epoch_1789_1815.json` add a cause {chapter tarutino → chapter maloyaroslavets} on words the library already holds. Candidates: 05-tarutino beat 2 «На следующий день Наполеон выходит из Москвы» (bre-1812, hr-ow1812), and the Panorama «Малоярославец» page (`muzei-panorama-borodinskaya-2dbc25`: «перекрыв все дороги на Калугу») or `bre-maloyaroslavets` p. 670. Regenerate with `tools/gen_frame_1812.py`. In `vectors.json`, give `ru-to-maloyaroslavets` a page (Bogdanovich or Mikhailovsky-Danilevsky on the march of 11–12 (23–24) Oct) and mark it S.
- accept: `passagesOf(epoch,{kind:'chapter',id:'maloyaroslavets'}).in.length ≥ 1`. The Атлас эпохи thread shows a ↓ passage between «Тарутино» and «Малоярославец». `vectors.json` holds no `"certainty": "U"`.

### P0 Rule of three fails in 42 of 54 region × chapter cells (only 8 of 35 pass in the seven 1812 chapters)
- evidence: computed with the logic of `chrono/src/core/validate.ts:593–606` from `regions.generated.json` `activeIn` and `synchrony.generated.json` `kind`. Only these cells are complete: army × {austerlitz, tilsit, neman, borodino, tarutino, maloyaroslavets, berezina, campaign-1813}, paris×paris, petersburg×smolensk, moscow×moscow, province×tarutino. Gaps in the core chapters include petersburg×borodino (no document), moscow×borodino (witnesses only), petersburg×moscow (one witness), stockholm×smolensk (only a `context` node, which the rule does not count), constantinople×maloyaroslavets (one witness) and washington×neman (documents only). In a release check each gap is an error (`open()` → errors). No test runs `checkEra(era1812, {release:true})`; `tests/cartridge.test.ts` uses small fixtures only. The synchrony grid with the rule of three is the product's advertised core.
- fix: (1) For the seven 1812 chapters, add the missing kinds in `data/research/v39/synchrony_1812.json` and run `tools/gen_synchrony_1812.py`. (2) Where a region cannot be filled, take that chapter out of the region's `activeIn` rather than show a half cell. (3) Add a test that prints `checkEra(era1812,{release:true}).errors` and fails once the count is meant to be 0.
- accept: a release check of era1812 gives 0 «правило трёх» errors for neman…berezina. The coverage table prints 35/35 for them.

### P0 The rights statement on screen does not match the pictures shown; six portraits are unregistered
- evidence: `chrono/src/ui/about.ts:72` reads «Портреты, полотна, гравюры и листы архива — только общественное достояние и открытые лицензии (CC0, CC BY, CC BY-SA)». The 113 pictures in use (`docs/img/relief/field/pictures-war-1812.json`) break down as: 26 «No Copyright – United States» (Brown, rightsstatements.org NoC-US, US-only by definition), 34 Library of Congress «no known restrictions» / «unaware of any copyright» / «free to use and reuse», 32 PD, 21 CC0. The last three LoC wordings are rights statements, not licences. Separately, the six portraits `chrono/src/data/eras/europe/reading-*.webp` are missing from `data/research/rights/registry.json` (0 matches for `reading-` / «Вороновск») and from `chrono/LICENSES.md`. Four of them (Kutuzov, Barclay, Bagration, Davydov) are crops of a 1912 book reproducing Hermitage paintings (ГЭ-7809, ГЭ-7818, ГЭ-8130; `europe/reading.ts:39–52`). CLAUDE.md §9 requires a recorded `permission` for images of objects in Russian museum collections in a product for sale, and none is recorded.
- fix: in `tools/rights_registry.py`, give every NoC-US/LoC row a `pd_basis` («автор ум. <год>; общественное достояние по сроку охраны»); every maker in the set died before 1900, but check each. Show that basis through `shortLic` (`chrono/src/ui/pictures.ts:134`). Reword About to «общественное достояние (в том числе по сроку охраны), CC0, CC BY, CC BY-SA». Register the six portraits. **Owner decision:** keep the Hermitage-derived portraits as reproductions from the 1912 book, with a note, or ask the museum and record `permission`.
- accept: the registry holds 220 rows including `reading-*.webp`. Each picture on screen carries an open licence or a stated PD basis, and the About text matches the data.

### P0 Austerlitz caption opens «Год спустя» right after the Trafalgar beat
- evidence: `chapters/p1-austerlitz.generated.json:113` reads «Год спустя — 20 ноября (2 декабря) 1805 года, Моравия. Перед зарёй туман…». The beat before it in the same chapter is Trafalgar, 21 Oct 1805, six weeks earlier. The «год» meant is the coronation of 2 Dec 1804, which is the last beat of the previous chapter. A teacher will read this as a factual error. Origin: `data/research/v54/frame_1812.json:486`.
- fix: «Ровно через год после коронации — 20 ноября (2 декабря) 1805 года, Моравия…», then regenerate with `tools/gen_frame_1812.py`.
- accept: no beat caption in p1 starts with «Год спустя».

### P1 Person cards show internal source codes and research notes
- evidence: in `people.generated.json`, Napoleon's stops (shown by `ui/room.ts:392` and `:524`) include `:2464` «25 августа — у Дорогобужа (FN_TL_EN); 26 августа — в Дорогобуже (FN_CG12)», `:2524` «Можайск, близ Бородина (по FN_CG12)» and `:2579` «вернулся «через день» (FN_CG12); по FN_TL_EN — 20 сентября». FN_* codes appear 15 times. After `ui/lifetext.ts` cleaning, birth and death lines still show: `:7` «по всей видимости, 5(16).9.1747»; `:8` «28.4.1813» (N.S. only, digits); davout `:627` «1 июня 1823, место на странице не названо»; ney `:758` «расстрелян «près de l'observatoire»»; poniatowski `:1013` «19 October [1813]»; barclay `:1460` «1761, в статье не указано»; platov «3-го января 1818 года, место смерти в статье не названо».
- fix: in `data/research/v40/raw/people.json` (and v71 for stops), move codes and notes into `provenance.citationDetail`. Write dates as «16 (28) апреля 1813», «13 (24) декабря 1761», «1 июня 1823, Париж». Regenerate with `tools/gen_depth_1812.py` and `tools/gen_stops_1812.py`.
- accept: the regex `FN_|в статье не|на странице не|по всей видимости|\[1813\]|[A-Za-z]{5,}` finds nothing in `stops[].what`, `stops[].place.name`, `born` or `died` after lifeText.

### P1 Research process notes shown as screen text in chronicle, forces, equipment and battles
- evidence: in `chronicle.generated.json`, `:376` shevardino ends «…дословной формулы итога не прочитано». `:771` spas-kupl reads «Дата 21 сентября (ст. ст.) — у В. А. Бессонова, 3 октября (н. ст.) — у В. Н. Земцова; итог в двух чтениях не прочитан»: both dates are the same day, so this is no discrepancy. `:953` polotsk-2 reads «…«by almost five to one»; дословной формулы итога не прочитано». `:1734` chashniki and `:1764` vitebsk-nov read «Итог в прочитанном источнике не сформулирован», and 9 texts end «(… пересказ)». In `forces.generated.json:20` the composition says «Итог на Немане для продукта — 422 000 по Минару (решение автора проекта); сам график Минара в этой сессии не открывался» (shown by `ui/room.ts:601`). `equipment.generated.json:498` reads «…в статье не даны («Not in the article»)». The `battles.generated.json` unit notes read «справочно, не прочитано» (13×).
- fix: in v40 raw (`forces.json` `result_ru` and `composition`, equipment), give one sourced line of outcome or leave the field empty; the gap belongs behind «Источник». Translate the English fragments. Regenerate.
- accept: `grep -E "не прочитан|не сформулирован|в этой сессии|пересказ\)|Not in the article|для продукта"` over the generated screen fields → 0.

### P1 Seven more Russian army lines rest on a placeholder citation marked U
- evidence: `vectors.json` `ru-1st-army`, `ru-2nd-army`, `ru-main-retreat`, `ru-flank-march`, `ru-pursuit`, `ru-wittgenstein` and `ru-chichagov` all have `provenance` {bre-1812, «опорные пункты пути; линия схематична, ждёт сверки», U}; `ru-to-maloyaroslavets` is covered in the P0 above. These are the only U marks in the cartridge (8 of 2155 provenances), and each one is a release error (`validate.ts:338`).
- fix: give each line its route pages (Bogdanovich, «История Отечественной войны 1812 года», which is already in the library for Smolensk and Abo) and mark S, or switch the lines off in release.
- accept: 0 `"certainty": "U"` in `chrono/src/data/eras/1812/`.

### P1 The Golfe-Juan quote rests on a tourist web page in English
- evidence: `chapters/e4-vienna.generated.json:114` «…высаживается с 1100 солдатами: «Привет тебе, Франция, земля героев!»». The provenance is `fn-route-napoleon` (napoleon.org «The Route Napoléon», magazine/places): «Napoleon exclaimed „Hail, France, land of heroes“» (перевод редакции). There is no edition and no page, and the line is a back-translation of an English rendering of a French legend. This breaks CLAUDE.md §8: a quote only with edition and page. Origin: `data/research/v70/epoch_1789_1815.json`.
- fix: find the French words in a printed source with a page, or drop the quote and keep the fact.
- accept: the caption's quote cites a page, or the caption has no quote.

### P1 The 29th Bulletin and the militia manifesto are quoted without edition and page
- evidence: in `synchrony.generated.json`, node `bulletin-29` («La santé de Sa Majesté n'a jamais été meilleure») has citationDetail «текст бюллетеня на сайте фонда» (S). Node `shishkov-manifest-opolchenie` («…в каждом дворянине Пожарского…») has «страница подборки» (NEB). The library already holds *Correspondance de Napoléon Ier* (used for the 30th bulletin, № 9541, p. 452) and the ПСЗ, vol. 32 (`bucharest-treaty-1812`).
- fix: cite the *Correspondance*, vol. 24, the 29th Bulletin with its number and page, and the ПСЗ-1, vol. 32, the manifesto of 6 July 1812 with its number and page. After reading the scan, mark V. Use `data/research/v39` → `gen_synchrony_1812.py`.
- accept: both nodes carry «с. N» and a volume.

### P1 The Trafalgar picture credits a man who died in 1796: «Robert Burns, 1759–1796 · 1805»
- evidence: in `pictures-war-1812.json`, key `loc-2021666651-admiral-nelson-s-victory-over-the-combin` (chapter austerlitz and beat frame-trafalgar-1805) has author «Burns, Robert, 1759-1796 Author.». The title shows it is a chapbook: «…With His Elegy. To Which are Added, the Ranting Highlandman; the Birds of Aberfeldy…». Burns wrote one of the added songs. `core/pictures.ts:112` `makerOf` turns the role «Author» into the picture's maker.
- fix: add a curator override in `data/research/v70/build_pics_spec.py` (no maker, «шотландский лубочный сборник песен, 1805») or drop the item; `rijks-200176302` «Трафальгарское сражение и смерть Горацио Нельсона» is already in the same chapter. Rerun `tools/wire_pics_1812.py`.
- accept: no picture label names a maker who died before the picture's date.

### P1 Picture labels show English date strings
- evidence: 21 pictures in use have a `date` like «c. 1812-1815», «ca. 1817», «[no date recorded; Engelmann press active 1816–1839]», «1813 (pub. June 4, 1813)», «1812 Dec.», «January 23, 1806» or «[182-?]». `makerOf` prints `p.date` as it is, next to the Russian title. `brown-239364` «Бивак казаков на Елисейских полях в Париже, 31 марта 1814» has `year: 1813` and an engraver «Jazet… 1814-after 1864».
- fix: normalise dates in `tools/wire_pics_1812.py` («около 1812–1815», «1813, издано 4 июня 1813», «не датировано, около 1816–1839») and set brown-239364 to 1814.
- accept: no Latin letters or square brackets in any `date` in `pictures-war-1812.json`.

### P1 Two Dutch prints from 1813 sit in the Tarutino chapter
- evidence: `pictures-war-1812.json` `chapters.tarutino` includes `rijks-20025769` «Ночной бивак казаков, 1813» and `rijks-20025949` «Казаки на просёлочной дороге у Бергена в Северной Голландии, 1813». The chapter covers September–October 1812 near Kaluga.
- fix: move both to `campaign-1813` in `build_pics_spec.py` and rewire.
- accept: the Tarutino strip has no picture dated after 1812 or showing another country.

### P1 Napoleon's route jumps to Mozhaysk during Borodino
- evidence: in `people.generated.json`, Napoleon's stops overlap: 1812-09-05 → 09-07 «у Шевардина (Бородинское поле)» and 1812-09-06 `:2524` «Можайск, близ Бородина (по FN_CG12)». The *Correspondance* heads its letters «Mojaïsk» as a postal place; `fili-1812.ts` itself quotes «Mojaïsk, 12 septembre 1812». The Petrovsky stop also gives two return dates (18 and 20 Sept), while `petrovsky-1812.ts` follows 18 Sept.
- fix: drop or rename the 6 Sept stop in the v40/v71 people research, keep 18 Sept as the return and put the other date in the note.
- accept: Napoleon has one place on each day from 5 to 7 Sept 1812, and one return date to the Kremlin.

### P1 People records cite «по странице источника» 62 times
- evidence: `people.generated.json:13`, `:21` and 60 more lines use `citationDetail: "по странице источника"` for roles and posts (Kutuzov, Bagration…). This gives no place in the edition (CLAUDE.md §8: «точное место в издании»).
- fix: quote the sentence relied on, as the other web citations do, or give the printed БРЭ volume and page. Use `tools/gen_depth_1812.py`.
- accept: 0 occurrences.

### P1 The Borodino → Moscow passage never shows in the epoch atlas; 17 of 36 passages are invisible there
- evidence: `epoch.generated.json:975` `led-31` runs from {kind: event, id: borodino} to {chapter: moscow}, but the thread `coalitions` steps from {kind: chapter, id: borodino}. `ui/room.ts:1037–1043` matches by kind and id, so no ↓ is drawn. Not shown in any thread: led-1, 3, 8, 9, 16, 17, 18, 19, 20, 21, 24, 27, 28, 30, 31, 33, 34.
- fix: in v70, use the thread's ref kind for led-31 (chapter borodino) and led-33 (chapter maloyaroslavets). Reorder or add thread steps so that the 1812 passages sit between consecutive items.
- accept: the «Атлас эпохи» thread «Россия в войнах с Францией» shows the Borodino → Moscow passage.

### P1 One caption mixes date styles, so a N.S. date reads as O.S.
- evidence: `chapters/07-berezina.json:45` reads «Мороз: у Смоленска 14 ноября, по Минару, −26 °C. … 3–6 (15–18) ноября под Красным отрезан корпус Нея». Minard's 14 Nov is N.S. but stands beside dual dates, so it reads as O.S. (= 26 Nov). The same N.S.-only style appears in chronicle `vilna` («8–9 декабря … 10 декабря … 12 декабря»), `ostrovno` («27 июля Барклай оставил Витебск») and the people Kutuzov «28.4.1813».
- fix: write «2 (14) ноября» and so on; every Russian-theatre date of 1812–1813 in two styles (§9).
- accept: no caption in chapters 01–07 has a bare day-month next to a dual date.

### P1 Thin chapters, and no quizzes anywhere
- evidence: `chapters/04-moscow.json` has 2 beats, `05-tarutino.json` 2 beats and `06-maloyaroslavets.json` 3 beats (one of them Vyazma). `quizzes: []` in all 16 chapters, although `era.json:32` names the mechanic «Ставка главнокомандующего». All 16 `textbookRefs` are `verified: false` (owner gives pages: known).
- fix: Moscow: add beats for Poklonnaya, 2 (14) Sept, and the Petrovsky palace, 4–6 (16–18) Sept, linked to the existing 1:1 scenes. Tarutino: add Lauriston at the camp, 23 Sept (5 Oct), and the partisans (nodes for Davydov and Figner exist). Add one «Ставка главнокомандующего» quiz each for Fili, the Tarutino march and Maloyaroslavets.
- accept: the moscow, tarutino and maloyaroslavets chapters have ≥ 4 beats each; each 1812 chapter has ≥ 1 quiz.

### P1 Key beats have no picture of their own (known: Fili, Smolensk, Lyceum, and many more)
- evidence: `pictures-war-1812.json` `beats` has only 11 keys. 44 of 55 epoch events have no picture, among them `frame-lyceum-1811`, `frame-austerlitz-1`, `frame-tilsit-2` (the raft), `frame-leipzig-2`, `frame-paris-1`, `frame-congress-opens-1814` and `frame-pushkin-derzhavin-1815`. None of the 32 chronicle events has one, borodino and smolensk included. The 11 pictures of the `moscow` strip show none of Fili. Fitting pictures already lie in the chapter strips: `brown-226402` (the raft at Tilsit), `brown-238183` (the entry into Paris), `brown-226195` (the Congress), `nypl-…8354` (Maloyaroslavets).
- fix: link the existing chapter pictures to their beats in `build_pics_spec.py` → `wire_pics_1812.py`. For Fili and the Lyceum, look for a PD reproduction in a pre-1927 printed book on archive.org, as was done for the portraits. Kivshenko's originals are in ГРМ and ГТГ (§9).
- accept: each beat of chapters 01–07, and the Lyceum, raft, Paris-entry and Congress events, opens on its own picture.

### P2 The same event has different numbers or times on different panels
- evidence: Shevardino: `chapters/03-borodino.json:69` gives «2-я армия теряет около 4500 человек», while the Borodino losses in `battles.generated.json` give «русские потери от 5000 до 6000» (FN). Russian losses at Borodino: `epoch.generated.json:984` (led-31) «44 тысячи» (История.РФ), against battles «от 40 до 50 тыс.» (БРЭ) and 45 000 (FN). The hour of the Fili council: `04-moscow.json` beat at 16:00 and the Kutuzov stop «13 сентября в 16 ч», against `fili-1812.ts` «к восьми часам вечера» (Ermolov, per Bezotosny).
- fix: on screen, name the source beside each number («по донесению 2-й армии», «по БРЭ»). For Fili, write «во второй половине дня», as the scene does.
- accept: wherever a number differs, the screen names its source.

### P2 Names are spelled in two ways across screens
- evidence: Студянка ×30 against Студёнка ×17: `07-berezina.json:86` has «у деревни Студянки», `scenes-war-1812.json` has «у Студёнки», a picture caption has «при деревне Студенке». Барклай-де-Толли ×28 against Барклай де Толли ×10 (`fili-1812.ts` uses the second). Ауэрштедт ×8 against Ауэрштед ×8.
- fix: keep one style list (for example Студянка, as in the battle name; Барклай-де-Толли, as in the cartridge) and apply it in the generators and the scenes.
- accept: one form of each name in `chrono/src/data/eras/1812` and `timemachine/*1812*.ts`.

### P2 Web pages and encyclopedias are labelled «академическая монография»
- evidence: 181 of the 358 library records have `sourceType: academic_monograph`, among them 62 napoleon.org pages, 27 bigenc, 16 history.ru portal pages, `fn-route-napoleon` (a tourist route page) and `hr-ow1812` (a portal article). The «Источник» layer presents them as monographs.
- fix: an owner decision on a schema value (`encyclopedia` / `institutional_page`) under §10; until then, `museum_catalog` where it fits.
- accept: no web page or encyclopedia entry is typed as a monograph.

### P2 A quote is copied from OCR without its capitals
- evidence: `epoch.generated.json` `led-34` citationDetail reads «…понесенное наполеоном в России в 1812 г., коренным образом изменило расстановку сил в европе» and «…прямым продолжением отечественной войны 1812 года» (РВИО, pp. 761, 764).
- fix: restore the capitals from the printed page in v70 and regenerate.
- accept: the quote matches the page.

### P2 Chronicle quotes institutional web prose without a page and keeps English quotes
- evidence: 18 of the 26 chronicle entries that quote cite a web section with no page, e.g. `borodino` «страница раздела «Бородино»», `vyazma` and `berezina` («День в истории», Presidential Library), `krasnoe-aug`. `mir`, `vilna` and `polotsk-2` keep untranslated English quotes on screen («Platov's cossacks ambushed…», «triumphant entrance», «by almost five to one»).
- fix: paraphrase modern institutional prose without quotation marks, or cite the printed source; translate the English.
- accept: every quotation mark in the chronicle's `text` has a page, or the text is a paraphrase.

### P2 Cause-and-effect lines on the exam page repeat themselves
- evidence: `chapters/01-neman.json:302` cause «Тариф 1810 года (1810)» → effect «Указ о пошлинах на французские товары — одна из причин разрыва 1812 года»; cause «Австрийский брак (1810)» → «Австрийский брак означает конец франко-русского союза»; `05-tarutino.json:230` cause «Фили. Москва (1812)».
- fix: in the generator that fills `causeEffect` from the epoch, write the cause as the event's own name without «(год)» and the effect as the result only («Россия облагает пошлинами французские товары — Наполеон готовится к войне»).
- accept: no effect line starts with the words of its cause.

### P2 Captions are too long to read in 5–8 seconds
- evidence: 44 of the 80 beat captions run over 140 characters (median 142 characters, 21 words). The longest: roots «Швейцарский поход» 172; eve «Австрийский брак» 169; roots «Расстрел герцога Энгиенского» 168 (on screen for 13 s); roots «Смерть Павла I» 165 (30 words); tilsit «Прейсиш-Эйлау» 165; eve «Захват Ольденбурга» 164; finland «Байлен» 163; eve «Открытие Лицея» 163.
- fix: keep each caption to 120 characters and 18 words or fewer, with one date; the second date and the figures go behind «Источник» (v54 and v70 research).
- accept: no caption over 130 characters.

### P2 European events are dated in one style, Russian ones in two
- evidence: Ulm, Trafalgar, Jena, the Berlin decree, Madrid, Bailen, Wagram, Enghien, Golfe-Juan («1 марта 1815») and Waterloo («18 июня 1815») are N.S. only. Austerlitz, Eylau, Friedland, Tilsit and the Vienna act are dual. CLAUDE.md §9 asks for two styles.
- fix: an owner decision: two styles everywhere, or N.S. for western events with a line in About saying so.
- accept: the rule is written in About and followed in the p0–e4 captions.

### P2 The Vienna 1759 scene puts its date pair in reverse order
- evidence: `chrono/src/data/eras/timemachine/vienna-belvedere-1759.ts:1` and `:157` have «19 (8) августа 1759», Gregorian first. Every other file writes Julian (Gregorian). The arithmetic is right (11 days in the 18th century).
- fix: «8 (19) августа 1759».
- accept: every pair in the repo reads Julian (Gregorian).

### P2 Synchrony nodes carry placeholder dates
- evidence: 28 nodes of year precision are dated «-07-01». `byron-awoke-famous-1812` is dated 1812-07-01 and so falls outside its chapter «Канун» (which ends 28 May), though Childe Harold came out in March 1812. `batyushkov-nizhny-navodnen-moskvoyu` is dated 1812-07-01 in Tarutino, but the letter was written after Moscow fell. `krylov-oboz` is dated 1812-07-01 in Maloyaroslavets.
- fix: give month precision where it is known (Byron, March 1812; Batyushkov, October 1812), in `data/research/v39`.
- accept: no node of a 1812 chapter falls before its chapter's opening month because of a placeholder.

### P2 Process wording in the scenes' knowledge layer
- evidence: `fili-1812.ts:13` and `:359` («…из этой сессии не открывались», «в этой сессии не открывалось»); `petrovsky-1812.ts:273` and `:337` («в этой сессии не перечитывались»); «мы не видели» six times (fili `:205`, `:208`, `:385`, `:473`; petrovsky `:136`, `:333`).
- fix: «Издание не сверено (отметка S)»; «изображение не изучено».
- accept: no «сесси» in `timemachine/*.ts` strings.

### P2 Bagration's portrait is described one way in one place and another way elsewhere
- evidence: `people.generated.json` `bagration.portrait` has the English title «Portrait of General Pyotr Bagration (1765-1812)», date «No later than 1825» and «инвентарный номер в записи не указан». `europe/reading.ts:48` credits «Эрмитаж, ГЭ-7818».
- fix: one record, with a Russian title and inventory number ГЭ-7818, in v40 people research.
- accept: the two match.

### P2 LICENSES.md lists no pictures
- evidence: `chrono/LICENSES.md:18–31` lists the relief, Minard and the research data. It does not list the 113 museum pictures, the Faber du Faur scans, Prokudin-Gorsky or the six portraits, and does not point to `data/research/rights/REGISTRY.md`. The open item on Minard's GPL digitisation is still listed there.
- fix: add a row that points to the registry, with counts by rights type.
- accept: LICENSES.md names every class of image the build ships.

### P2 A doubtful identification in the Paris strip
- evidence: `pictures-war-1812.json` `chapters.paris` has `cma-1943-645` «Портрет мужчины, возможно, императора Александра I».
- fix: drop it, or move it to the end of the strip; `brown-242082` «Александр» already covers Alexander.
- accept: no «возможно» in a caption in the first three places of a strip.

### P2 Wikimedia Commons is still used by the terminal, though not by ChronoGlobe
- evidence: `data/research/rights/registry.json` `commons_to_replace` = 17 (v35 stories: Hess, Vereshchagin, Myasoyedov, Repin…), used by `docs/index.html`. The ChronoGlobe build (`docs/chrono`) has no wiki host; only the ban list in `assets/index-*.js` mentions one.
- fix: replace them before any demo that shows the terminal (out of the ChronoGlobe lane).
- accept: `commons_to_replace` = 0.

---

## Counts

- Causal passages «привело к»: 36, every one with provenance (0 without a source). 6 carry a page or article number; 30 rest on a quoted sentence of a web page (БРЭ online, История.РФ, napoleon.org). Flags: 42 S, 2 V.
- Steps of the epoch threads: 76, of which 56 have no passage. In the 1812 spine, tarutino→maloyaroslavets, maloyaroslavets→vyazma, vyazma→berezina, neman→saltanovka, saltanovka→krasnoe-aug, smolensk→shevardino and shevardino→borodino are missing. Chapters with no passage in or out: maloyaroslavets, campaign-1813, leipzig, paris, vienna, roots, tilsit, finland, eve. 17 of the 36 passages are never drawn in the Атлас эпохи thread view.
- Provenance records in the 1812 cartridge: 2155. U marks: 8 (all in `vectors.json`). Citations reading «по странице источника»: 62 (people). Citations with no page-like locator: 978, mostly web quotes (people 347, battles 114, forces 65).
- Quotations on screen without edition or page: 2 chapter captions (Golfe-Juan; «большая батарея», Wagram), 18 chronicle entries, 2 synchrony nodes (`bulletin-29`, `shishkov-manifest-opolchenie`). Misattributed quotes found: 0 beyond the Rostopchin line already fixed (the Fili, Poklonnaya and Petrovsky quotes checked against their pages as recorded).
- Wikipedia or Wikimedia hosts in data that reaches the ChronoGlobe build: 0. Web hosts not on the whitelist: copernicus (data licence), creativecommons.org (licence links), govinfo.gov (1 note).
- Julian/Gregorian pairs checked across the 1812 cartridge, the scenes, the epoch research and europe/*.ts: 0 arithmetic errors (12 days in the 19th century, 11 in the 18th, 7 in 1270, 5 in 988). 1 pair in reversed order (Vienna 1759). Mixed or single-style dates: see the P1 and P2 findings.
- Pictures in use (ChronoGlobe): 113 unique — PD 32, LoC «no known restrictions / free to use» 34, NoC-US (Brown) 26, CC0 21, CC BY 0, CC BY-SA 0. Without a maker: 8. With an English date: 21. With a wrong maker: 1 (Burns). Rights registry: 214 rows, all «open»; 6 shipped portraits not registered; 0 images from Russian museum collections in the pictures file. 4 portraits derive from Hermitage paintings via a 1912 book, with no `permission`.
- Pictures tied to their own beat: 11 of 55 epoch events, 0 of 32 chronicle events. Chapter strips: every one of the 16 chapters has 3–17 pictures.
- Rule of three: 12 of 54 cells complete; 8 of 35 in the 1812 chapters 01–07. Synchrony nodes: 147 (107 V, 40 S); kinds: witness 56, official 47, reflection 42, context 2.
- Chapters: 16, with 80 beats. Thinnest: moscow 2, tarutino 2, maloyaroslavets 3. Quizzes: 0 of 16. textbookRefs verified: 0 of 16. Caption length: median 142 characters; 44 over 140.
- Screen strings with process notes or untranslated English (excluding the citation layer): chronicle 15, people 25+ (15 FN codes, plus birth and death notes), forces 1, equipment 5, arms 2, battle units 16.

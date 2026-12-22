# Военный совет в Филях, 1 (13) сентября 1812 года — research for the 1:1 scene

Compiled 21 December 2026 for the time-machine scene «Фили». Research only: no code, no pack entries.

**How to read this file.** Every fact carries: the source (kind · author or institution · title · year · place in it · URL read),
a mark **V / S / U** (CLAUDE.md §8) and an evidence label **confirmed / mentioned / reconstruction** (decision of 2 Dec 2026).

- **No fact in this file is V.** Every primary edition I needed (Ермолов 1863–65/1991, Щукин 1897, Богданович 1859, Михайловский-Данилевский
  1839, Висковатов 1900) sits on archive.org or imwerden.de, and the session's proxy refused both hosts (see «Gaps»). Everything below
  was read in a modern scholarly article, a museum record or a museum page (**S**), or is a lead (**U**).
- Quotations were read through the web-fetch tool, which returns text extracted from the page or PDF, not the page image. Each quotation
  says how many readings agreed. Project practice is two agreeing readings before release; one-reading quotations are marked.
- Old-style dates are converted by +12 days.

## 0. What was reused from the base

| id (file) | what it gives | mark |
|---|---|---|
| `kutuzov-report-moscow-1812-09-04` (v39/raw/sources_official.json; check in verify_official.json, `confirmed`) | Kutuzov's report to Alexander I from Жилино, 4 (16) Sept, quoted by Безотосный p. 144 fn 22 → Щукин, ч. I, 1897, с. 95 | S |
| `volkonsky-diary-fili-1-sept` (v39/raw/sources_witness.json; verify_witness.json, `confirmed`) | Д. М. Волконский arrives at Fili in the evening, learns of the council | S |
| `volkonsky-diary-moscow-2-sept`, `volkonsky-diary-fire-4-sept` | next two days | S |
| napoleon.org timeline stops in v40/raw/people.json (Kutuzov, Barclay) | «At 4pm on 13 September, the day after the Russian army had arrived in Fili» | S |
| `labaume-1814` p. 180 (v52/moscow_1812.json) | 14 Sept, ~14:00, view of Moscow from a hill, «par un temps superbe, un millier de clochers dorés» | S |
| `v-bourgogne-moscow` (v37/people.json) | 14 Sept: «It was a beautiful summer's day; the sun was reflected on all the domes…» (Gutenberg #59489) | V in base |
| `moscow-calm-15-evening` (v52) | 15 Sept evening «le temps était fort calme» (Labaume p. 190) | S |
| `rostopchin-afisha-16-31-aug-1812` (v54/frame_1812.json) | Rostopchin's broadsheet of 31 Aug (12 Sept), № XVI, p. 48 | V in base |
| `davydov-vorota-zaperty` (v39/synchrony_1812.json) | peasants lock village gates, 29 Aug–8 Sept (o.s.) | S |
| `ru-grenadier-1807` (chrono/src/data/eras/1812/uniforms.generated.json) | Висковатов ч. 10, с. 196–211: coat, collar, grenade on grenadier kiver (1808) | V in base |
| `visk-1307-…`, `visk-1314-grenadier-greatcoat-1809` (refs/1812/manifest.json) | plates: general and staff officer of grenadier regiments 1807–1811; grenadier in greatcoat 1809 | captions only |
| claims_checked `moscow-1` | Александров, Костерев, «Отечественная война 1812 года в Подмосковье. Словарь-справочник» (М., 2014), chronology: «1 (13 сентября)… Совет в Филях.» | S |
| `bogdanovich-1859-2` (v52 edition record) | Богданович, т. 2 — not readable this session | — |

## 1. The council

### 1.1 Date

- **1 (13) сентября 1812 года.** confirmed.
  - Безотосный В. М., «Совет в Филях» (academic article, PDF on the Borodino museum site; collection and year not printed in the file),
    p. 140: «решалась судьба Москвы 1 (13) сентября»; p. 144: «Военный совет состоялся 1 сентября». S (2 readings agree on the date).
    https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf
  - The same article, p. 140: a «выписка на 1 сентября 1812 г. из Журнала военных действий» lists the participants (see 1.3) —
    a document of the time, seen only through the article. Fn 5: «М.И. Кутузов. Сб. документов. Т. VI [sic; elsewhere IV]. Ч. 1. М., 1954.
    С. 220–221; Бородино: Документы, письма, воспоминания. М., 1962. С. 187–188.» S.
  - Волконский's diary entry of the same day (base, S) and Kutuzov's report of 4 (16) Sept (base, S).

### 1.2 Hour — the sources disagree

| version | source | mark | evidence |
|---|---|---|---|
| 16:00 | Fondation Napoléon, chronology «1812 La Campagne de Russie : 2 : De Borodino à Moscou» (H. Davey-Wright, tr. I. Delage, Sept 2012): «À 16 heures, le 13 septembre» (this session, 1 reading; base: 2 readings, EN+FR). No source named for the hour. https://www.napoleon.org/histoire-des-2-empires/chronologies/1812-la-campagne-de-russie-2-de-borodino-a-moscou/ | S | mentioned (modern chronology, basis not given) |
| generals summoned **for 8 p.m.** | Безотосный p. 142, quoting Ермолов in guillemets: «что не ему присвоена будет мысль об отступлении, приказал к восьми часам вечера созвать гг. генералов на совет» (2 readings). Fn 14: «Записки А.П. Ермолова 1798–1826. М., 1991. С. 200–203». Memoir itself not seen. | S | mentioned (one participant, memoir written later) |
| generals summoned **for 8 p.m.** — read on the page | Ермолов А. П. Записки. Ч. 1: 1801—1812. М., 1865, **с. 210** (archive.org `zapiskialeksejapetrovichaermolovach141`, leaf 213 = p. 210; read on the page image 22 Dec 2026): «Князь Кутузовъ, внимательно выслушавъ, не могъ скрыть восхищенія своего, что не ему присвоена будетъ мысль объ отступленіи, и, желая сколько возможно отклонить отъ себя упреки, приказалъ къ восьми часамъ вечера созвать Гг. Генераловъ на совѣтъ.» | **V** | mentioned (one participant, memoir written later) |
| summoned **«часу въ пятомъ»** (between 4 and 5 p.m.) | Михайловский-Данилевский А. И. Описание Отечественной войны 1812 года. Ч. 2. СПб., 1840, **с. 285** (archive.org `opisanieotechestvennojvojny1812godapovy10`, leaf 296 = p. 285): «День склонялся къ вечеру, однако не было еще отдано приказаній, ни къ сраженію, ни къ оставленію Москвы. Часу въ пятомъ, Фельдмаршалъ приказалъ созвать въ свою главную квартиру, деревню Фили, …»; «Беннигсена ждали долго.» | **V** | mentioned (official history by documents; the author was on Kutuzov's staff, not at the council) |
| «вечером» | История.РФ (РВИО), «Краткий курс истории. Совет в Филях» (no author, no date): «Вечером 1 (13) сентября собрались участники совета.» (1 reading) https://history.ru/read/articles/kratkii-kurs-istorii-soviet-v-filiakh | S | mentioned |
| «поздним вечером» | Музей-панорама «Бородинская битва», press release «Музей „Кутузовская изба“. Изба Военного Совета. Начало XIX века» (2025): «крестьянской утварью поздним вечером 13 сентября 1812 года» — the museum's staging of its exhibition, not a dated statement. http://1812panorama.ru/sites/default/files/KI-press-2025.pdf | S | reconstruction (museum's) |
| «в два часа» | Л. Н. Толстой, «Война и мир», т. III, ч. 3, гл. IV — from memory, text **not read** this session (tolstoy.ru volume page cut at 120 000 characters). | U | mentioned (fiction) |

- **Indirect check:** Волконский writes «Вечеру приехал я в армию на Фили, узнал, что князь Кутузов приглашал некоторых генералов на совещание…»
  (base, S) — by his evening arrival the council was already over or under way and talked about. That fits an afternoon start better
  than an 8 p.m. summons. Our inference; reconstruction.
- **End of the council:** no source read gives an hour. Fondation Napoléon: «Au soir du 13 septembre, la décision était annoncée.»;
  «À 11 heures, l'artillerie commença à sortir de la ville.» (undated in the sentence; context the night of 13–14);
  «L'infanterie a commencé quelques heures plus tard, à 3h du matin le 14 septembre.» (1 reading). S, mentioned.
- **For the scene:** a dusk landing sits between the two documentary-ish versions (council under way from 16:00 / generals summoned
  for 20:00). State on the card that the hour is disputed and name both versions. reconstruction.

### 1.3 Who took part

All lists below are as Безотосный reports them (S, one reading of the article's pp. 140–141 unless noted). The memoirs themselves were
not seen.

| person | named by | evidence |
|---|---|---|
| М. И. Кутузов | all | confirmed |
| Л. Л. Беннигсен | Журнал военных действий (выписка на 1 сент.), Левенштерн, Ермолов (among the «главных лиц», by inference); napoleon.org «Bennigsen et Barclay de Tolly étaient présents»; История.РФ | confirmed (document) |
| М. Б. Барклай де Толли | Журнал; Левенштерн; Волконский (diary, same day); napoleon.org; История.РФ | confirmed (document + diary) |
| Д. С. Дохтуров | Журнал; Левенштерн; Ермолов; История.РФ | confirmed (document) |
| П. П. Коновницын | Журнал; Левенштерн; Ермолов; his own words to Михайловский-Данилевский (1.5) | confirmed (document) |
| А. И. Остерман-Толстой | Журнал; Левенштерн; Ермолов; Волконский; История.РФ | confirmed (document) |
| А. П. Ермолов | Журнал; Левенштерн; his own Записки | confirmed (document) |
| К. Ф. Толь | Журнал; Левенштерн. Not in Ермолов's or Беннигсен's lists; Барклай mentions him only at the talk with Kutuzov before the council | confirmed (document), disputed by two memoirists |
| Н. Н. Раевский | Беннигсен (Письма, Киев, 1912, с. 79); Ермолов; Барклай (as one who supported the retreat, p. 141); История.РФ. Not in the Журнал | confirmed (two participants' memoirs), not in the document |
| Ф. П. Уваров | Беннигсен; Ермолов; История.РФ. Not in the Журнал | confirmed (two memoirs), not in the document |
| М. И. Платов | Беннигсен; in the literature «которого забыли звать» (Сапожников, дисс., 1995, с. 121, fn 6) | mentioned |
| С. С. Ланской | per кн. А. Б. Голицын, invited only after the council ended (fn 7) | mentioned |
| П. С. Кайсаров | only in Tolstoy's novel; Безотосный does not count the novel as a source | mentioned (fiction) |

- The Journal extract, quoted by Безотосный p. 140 (2 readings): «был приведен пофамильный список участников (из 8 человек – М.И. Кутузов,
  Л.Л. Беннигсен, М.Б. Барклай де Толли,» / «Д.С. Дохтуров, П.П. Коновницын, А.И. Остерман-Толстой, А.П. Ермолов, К.Ф. Толь)».
- Ермолов's list as Безотосный words it (his own wording, not a quotation; p. 141): «перечислил помимо главных лиц» / «фамилии Дохтурова,
  Уварова, Остермана-Толстого, Коновницына и Раевского» / «как тогда находившихся в избе крестьянина М. Фролова.» (2 readings)
- Безотосный p. 140 also gives the historiographic range «от 7 до 13 человек» (Тотфалушин, fn 4). Russian Museum record of Kivshenko's
  painting: «Совещание проходило в обстановке полной секретности и без ведения протокола» / «поэтому точное количество его участников
  неизвестно.» (S, 1 reading). There is no minute; the Journal extract is a list, not a record of the debate.

- **Read on the page, 22 Dec 2026 (V).** Ермолов 1865, ч. 1, **с. 211**: «Совѣтъ составили: Главнокомандующій, Военный Министръ, Барклай
  де Толли, Генералъ Баронъ Беннингсенъ, Генералъ Дохтуровъ, Генералъ-Адъютантъ Уваровъ; Генералъ-Лейтенанты: Графъ Остерманъ-Толстой,
  Коновницынъ и Раевскій; послѣдній пріѣхавшій изъ арріергарда …, почему Генералъ Милорадовичъ не могъ отлучиться отъ него.» Barclay
  spoke first; Kutuzov then had the generals give their opinion «начиная съ младшаго въ чинѣ» (same page). Михайловский-Данилевский
  1840, ч. 2, **с. 285**: Беннигсен, Барклай, Дохтуров, Уваров, Остерман, Раевский, Коновницын, Ермолов, Кайсаров, Толь; Милорадович
  not invited (rear guard). **С. 286**: «журнала, или протокола происходившаго въ Филяхъ военнаго совѣта, составлено не было»; the
  arguments «сохранились въ донесеніяхъ, представленныхъ ими Государю». **С. 288**: with Bennigsen — Дохтуров, Уваров, Коновницын,
  Ермолов; with Barclay — Остерман and Толь (the sentence runs on to p. 289, not read).

### 1.4 Where they sat

- **No document or memoir read gives a seating plan.** Безотосный's article has none.
- The only seating «sources» are Tolstoy (fiction, U) and Kivshenko's painting (1.6, §6), which follows Tolstoy. Treat any seating in the
  scene as reconstruction "after the painting".

### 1.5 What was argued (as reported by Безотосный, S; footnotes name the memoirs; one reading unless noted)

- **Барклай** spoke for retreat: «объявил, что для спасения отечества главным предметом было сохранение армии» (p. 142; fn 15: Барклай де
  Толли М. Б. Изображение военных действий 1812 года. М., 2012. С. 37). By Барклай's account, Остерман, Раевский and Коновницын backed
  abandoning Moscow (p. 141). mentioned (his own later account).
- История.РФ: Кутузов «сначала дал слово Барклаю де Толли, который высказался за продолжение отступления.» It also gives words it ascribes
  to Барклай, introduced «Именно ему принадлежат слова»: «Сохранив Москву, Россия не сохранится от войны, жестокой, разорительной.» /
  «Но сберегши армию, еще не уничтожаются надежды Отечества.» — «которые иногда приписывают ему самому» (i.e. to Кутузов). No source given.
  S for the article; **the words: U** (primary not found) — do not show as a quotation until found in Барклай's «Изображение».
- **Беннигсен** proposed «в течении ночи перевести все наши войска на правый фланг и двинуться навстречу неприятеля» (p. 142; fn 16: Беннигсен
  Л. Л. Письма о войне 1812 г. Киев, 1912. С. 80–81). mentioned. The position was his: История.РФ «Позиция между Филями и Воробьевыми горами,
  выбранная начальником Главного штаба Русской армии Л. Л. Беннигсеном»; БРЭ «Выбранная генералом от кавалерии бароном Л. Л. Беннигсеном
  позиция у стен Москвы оказалась крайне невыгодной.» (S, 1 reading each).
- **Остерман-Толстой** opposed Беннигсен, asking whether he «Может ли он удостоверить в успехе?» (p. 143; fn 17: Смирнов А. А. «Я — Солдат»,
  2017, с. 79–82; Ермолов с. 205; Беннигсен с. 82; Барклай с. 37–38). Four accounts named → confirmed in substance; the exact wording: mentioned.
  Волконский the same evening (base verify note): «Остерман неожиданно был того же мнения противу Бенигсена и многих.» (S)
- **Ермолов** first criticised the position, then voted to attack; his own explanation: «Не решился я, как офицер, не довольно еще известный,
  страшась обвинения соотечественников» (p. 143; fn 18: Записки, с. 204). mentioned.
- **Коновницын**, to Михайловский-Данилевский in 1813: «Я не подавал голоса к сдаче Москвы и в военном совете предложил идти на неприятеля».
  Read twice: Безотосный p. 144 (fn 25: Михайловский-Данилевский А. И. Журнал 1813 года // 1812 год… Военные дневники. М., 1990. С. 314)
  and the e-copy of that edition, page mark [314] (https://militera.lib.ru/db/1812/06.html — host not on the whitelist). It continues:
  «Я только один раз, сказал он, советовал отступать в отечественную войну, это было при Красной Пахре.» S, mentioned (recorded within
  a year by a diarist from the speaker).
- **The vote:** Тотфалушин's summary as quoted p. 143: «Голоса разделились примерно поровну, хотя и с некоторым перевесом в пользу
  сторонников сражения» (fn 19: Тотфалушин В. П. М. Б. Барклай де Толли в Отечественной войне 1812 года. Саратов, 1991. С. 105).
  БРЭ, «Кутузов Михаил Илларионович»: «На совете в Филях, вопреки мнению большинства, принял решение о сдаче противнику Москвы,» /
  «позволившее сохранить боеспособность войск.» https://bigenc.ru/c/kutuzov-mikhail-illarionovich-081731 (S, 1 reading).
- **Волконский's summary that evening** (base, S): «…ибо на Поклонной горе драться нельзя, а неприятель послал в обход на Москву. Барклай
  предложил первой, чтобы отступить всей армии по Резанской дороге через Москву.» New this session (1 reading, page marks of the 1990
  edition as given on militera): «Я о сем решении оставить Москву узнал у Бенигсена, где находился принц Виртемберской» [143];
  «не дав под Москвою ни единого сражения, что обещали жителям» [143].

### 1.6 Kutuzov's words

| text | where it stands | mark | evidence |
|---|---|---|---|
| «В таком крайне сумнительном положении, по совещании с первенствующими нашими генералами, из которых некоторые были противного мнения, должен был я решиться попустить неприятеля взойти в Москву […] Осмеливаюсь всеподданнейше донести вам, всемилостивейший государь, что вступление неприятеля в Москву не есть еще покорение России.» | Report to Alexander I, Жилино, 4 (16) Sept 1812 — base `kutuzov-report-moscow-1812-09-04` (via Безотосный p. 144) | S | **confirmed** (document of the time). The only words of Kutuzov about the council that rest on a document. |
| «С потерянием Москвы не потеряна еще Россия и что первою обязанностью поставляет он сберечь армию,» / «сблизиться к тем войскам, которые идут к ней на подкрепление, и самым уступлением Москвы» / «приготовить неизбежную гибель неприятелю...» | Безотосный p. 143, «приписываемые Кутузову»; fn 20: «Аналитический проект военных действий в 1812 гг. П.А. Чуйкевича // Российский архив. Т. VII. М., 1996. С. 41–57» (2 readings of the words) | S (first clause in 2 readings, the rest in 1) | mentioned. Reported speech, not a verbatim record; why a footnote to Чуйкевич's paper carries words of 1 Sept is not explained in what was read — check the page before use. |
| «Je sens que je paierai les pots cassés mais je me sacrifie pour le bien de ma patrie. J'ordonne la retraite.» | Fondation Napoléon chronology (above), citing M.-P. Rey, *L'Effroyable tragédie*, 2012, p. 168–169 | S | mentioned (a French rendering of a later Russian retelling; Russian original — commonly «…Повелеваю отступить» from Михайловский-Данилевский — **not read: U**) |
| «Оставив Москву, мы сохраним армию, потеряв армию, мы потеряем Москву и Россию» | Russian Museum record of Kivshenko's painting, introduced «Он говорил:» | S | mentioned; no primary given. Not to be shown as Kutuzov's words. |
| «Приказываю отступать!» | culture.ru record of a print in the Tolstoy Museum (§6), introduced «фельдмаршал Михаил Кутузов встал и сказал слова, ставшие историческими:» | S | mentioned; no primary. Not to be shown. |

- **Read on the page, 22 Dec 2026 (V).** Михайловский-Данилевский 1840, ч. 2, **с. 374—375** prints the report «привезенное Полковникомъ
  Мишо» in full: p. 375 «Осмѣливаюсь всеподданнѣйше донести Вамъ, Всемилостивѣйшій Государь, что вступленіе непріятеля въ Москву не
  есть еще покореніе Россіи.»; also «пока армія … цѣла и движима …, дотолѣ еще возвратная потеря Москвы не есть потеря Отечества».
  No date on these pages (4 Sept from Безотосный's note). The same work, **с. 285—286**, gives Kutuzov's words at the council: «Доколѣ
  будетъ существовать армія и находиться въ состояніи противиться непріятелю, до тѣхъ поръ останется надежда счастливо довершить войну,
  но по уничтоженіи арміи, и Москва и Россія потеряны.» — official history, no protocol: mentioned. On p. 288 Barclay answers
  Bennigsen: «Въ ночной темнотѣ трудно различать войска, скрытыя въ глубокихъ рвахъ, а между тѣмъ непріятель можетъ ударить на насъ.»
  **С. 287** (read on the page 22 Dec): Беннигсен — «Стыдно оставить столицу безъ выстрѣла. Если мы рѣшимся отступить, то никто не
  повѣритъ, что Бородинское сраженіе нами выиграно, когда послѣдствіемъ его окажется потеря Москвы.»; he proposes «собрать ночью всѣ
  силы на лѣвомъ крылѣ, и идти на центръ Наполеона». **С. 286**: Барклай — «Горестно оставить столицу, но если мы не лишимся мужества
  и будемъ дѣятельны, то овладѣніе Москвою приготовитъ гибель Наполеону.» (In the scene these go into the generals' figure notes,
  marked «упоминается».)
  **С. 289**: Остерман — «Москва не составляетъ Россіи; наша цѣль не въ одномъ защищеніи столицы, но всего Отечества, а для спасенія
  его главный предметъ есть сохраненіе арміи»; Раевский, приехавший к концу совещания (from his notes, footnote): «Россія не въ Москвѣ,
  среди сыновъ она. Слѣдовательно, болѣе всего должно беречь войска. Мое мнѣніе: оставить Москву безъ сраженія, но я говорю, какъ
  солдатъ.» **С. 290**: «Фельдмаршалъ заключилъ засѣданіе слѣдующими словами: „Съ потерею Москвы не потеряна Россія. Первою обязанностью
  поставляю сохранить армію и сблизиться съ тѣми войсками, которыя идутъ къ намъ на подкрѣпленіе. Самымъ уступленіемъ Москвы
  приготовимъ мы гибель непріятелю. Изъ Москвы я намѣренъ идти по Рязанской дорогѣ. Знаю, что отвѣтственность обрушится на мнѣ, но
  жертвую собою для блага Отечества.“ Сказавъ, онъ всталъ со стула и присовокупилъ: „Приказываю отступать.“» Then: «Военный совѣтъ
  продолжался долго. … Наконецъ, во мракѣ вечера, отворились двери избы, занятой Фельдмаршаломъ.» So «Приказываю отступать» (listed
  below as «no primary») stands in the official history of 1840: mentioned, not a document. These closing words are what Безотосный
  (p. 143) calls «приписываемые Кутузову».

**Recommendation for the scene (updated 22 Dec):** the report of 4 (16) Sept stays the one document of Kutuzov's words; M.-D.'s council
words (p. 290) close the quest marked «упоминается», with edition and page; the candles rest on «во мракѣ вечера» (p. 290). Earlier recommendation: only the report of 4 (16) Sept goes on screen as Kutuzov's words (with «из донесения Александру I, 4 (16)
сентября»). The rest belongs in «Источник +» as legend with its trail.

### 1.7 The night after (for the scene's ending)

- Decision announced on the evening of 13 Sept; artillery leaves at 11 p.m.; infantry from 3 a.m. on 14 Sept; Miloradovich's one-day truce;
  Murat's troops reach Dorogomilovo not before 14:00 on 14 Sept (Fondation Napoléon chronology, French quotations in 1.2 and §7). S, mentioned.
- Route: БРЭ, «Отечественная война 1812»: «Оставив Москву, российские войска отходили по Рязанской дороге.» https://bigenc.ru/c/otechestvennaia-voina-1812-30a318 (S).

## 2. The izba and Malasha

### 2.1 Whose house

- **Михаил Савостьянов Фролов** (i.e. Mikhail, son of Savostyan, family name Frolov). mentioned (no document of 1812 seen; the name
  stands in museum and scholarly texts):
  - Museum history page: «в избе крестьянина Михаила Савостьянова Фролова» (summary + verbatim, 2 readings) https://www.1812panorama.ru/museum/history
  - Press release 2025: «13 (1) сентября 1812 года в деревне Фили в избе крестьянина Михаила Савостьянова Фролова состоялось» / «заседание
    Военного совета русских генералов.» (1 reading)
  - Безотосный p. 141: «в избе крестьянина М. Фролова» (2 readings; the author's words).
  - История.РФ: «Местом заседания совета стала изба крестьянина Михаила Фролова.»
  - culture.ru record (Tolstoy Museum): «Михаил Кутузов созвал военный совет в доме филевского крестьянина Михаила Фролова.»
- Tolstoy calls the owner **«Андрей Савостьянов»** — from memory, **not read: U**. If confirmed in the 90-volume edition (т. 11), the novel's
  name merges the patronymic into a first name. Do not use «Андрей» on screen.
- Museum class page «Кутузовская изба. Всякий дом хозяином держится»: «К 1812 году семья Михаила Фролова была самой большой в деревне.»
  http://1812panorama.ru/visitors/museum-classes/kutuzovskaya-izba-vsyakiy-dom-hozyainom-derzhitsya (S, children's programme text; mentioned).

### 2.2 What the house and room were like

- **Exterior, before 1868 — physical evidence.** А. К. Саврасов, «Кутузовская изба в Филях», study, 1860s, oil on cardboard, 16,5 × 10,7,
  ГТГ Инв. 15100, «Поступило из Цветковской галереи. 1925». Record text: «Он написан не позднее 1867-го»; inscription on the reverse
  «Хвили. Изба 12-го Кутузова»; in his papers Саврасов noted «подлинная до пожара». Also: «Совет проходил в самой большой крестьянской избе,
  не примечательной своей архитектурой.» https://my.tretyakov.ru/app/masterpiece/144120 (Tretyakov's own app; host not on the whitelist;
  tretyakovgallery.ru refused the robot). S; the study itself = confirmed evidence of the house's look in the 1860s (we have not seen the image).
  The Panorama museum shows a Саврасов sketch too: «Живописный эскиз художника А.К. Саврасова, запечатлевший избу до разрушительного пожара
  1868 года,» https://1812panorama.ru/en/node/298 (S).
- **Interior in 1812: no description found in any source read.** No measured size, no plan, no count of windows or icons.
- **What the museum shows today** (its own reconstruction, basis not stated): «Вы попадете в крестьянский дом с образами в красном углу,
  с настоящей русской печкой и» / «крестьянской утварью поздним вечером 13 сентября 1812 года.» (press release 2025; same wording on
  https://1812panorama.ru/en/node/889). S, reconstruction (museum's).
- **Ethnographic frame** — БРЭ, «Русская печь» (no author printed) https://bigenc.ru/c/russkaia-pech-bfcc41, S, 1 reading:
  - the stove «помещалась ближе к входной двери, чем к фасаду дома»; «Обыкновенно печь была смещена к одному углу избы»;
  - «напротив находился красный угол – место, где хранились иконы и семейные ценности» (and the place of honour at the table);
  - «От выступов в печи к стене под потолком настилались полати»; «На верхней плоскости печи устраивалась «лежанка», где спали представители
    старшего поколения и дети.» — the basis for a child on the stove;
  - «по-белому» smoke goes into a chimney; «Уже с 19 в. печи «по-чёрному» считались атрибутом бедности и «некультурности».» Which kind stood
    in the Frolov house is unknown → reconstruction (largest house of the village: a white stove is the safer choice, say so).
  - Lighting (лучина, светец, свеча) is not in this article.

### 2.3 Malasha

- **No record of a real girl was found.** Tolstoy's novel is the only source located, and the Tretyakov record calls her fictional:
  «глазами вымышленного персонажа – шестилетней дочери хозяина Малаши» and «Малаша робко и радостно смотрела с печи на лица, мундиры
  и кресты генералов» (record of Kivshenko's painting, https://my.tretyakov.ru/app/masterpiece/21817, S, 1 reading). evidence: mentioned
  (fiction only). The Tretyakov text says «дочери»; the novel, from memory, says «внучка» — U.
- Who recorded a real Malasha's story, when and where: **not found** (searched museum sites, BRE, HSE, the Borodino museum PDFs).
- **For the scene:** Malasha may appear only as Tolstoy's character, labelled «персонаж романа», never as a witness.

### 2.4 The house after 1812

| year | event | source | mark / evidence |
|---|---|---|---|
| 1860s (≤1867) | Саврасов paints the house | ГТГ Инв. 15100 (above) | S / confirmed (object) |
| June 1868 | the house burns | ГТГ record: «в июне следующего года постройка сгорела»; Panorama museum node/298 «до разрушительного пожара 1868 года»; История.РФ «В 1868 году изба сгорела, но была восстановлена в 1887 году.» | S / confirmed by three independent institutions; no 1868 document seen |
| 1883 | site marked: «Место, на котором находилась изба Военного совета, отмечено памятным знаком,» / «установленным по предложению и на средства Общества офицеров Гренадерского Корпуса.» / «Памятник представлял собой ВЕРСТОВОЙ СТОЛБ со Смоленской дороги, которому была придана форма обелиска.» | museum history page | S |
| 1886 | «В 1886 году Обществу хоругвеносцев храма Христа Спасителя разрешено возобновить «Избу Кутузова»» / «на месте бывшей избы, где состоялся Военный совет.» | museum history page | S |
| 1887 | «В 1887 году ИЗБА ВОЕННОГО СОВЕТА воссоздана по проекту архитектора Д.М. Струкова.» / «Это был один из первых в стране музеев, посвященных Эпохе 1812 года.» Also press release: «В 1887 году изба была воссоздана по проекту архитектора Д.М.Струкова и стала одним из первых» | museum history page + press release | S / confirmed (two museum texts, one institution) |
| 1912 | «Состоялось освящение ЧАСОВНИ АРХИСТРАТИГА МИХАИЛА,» / «построенной возле Кутузовской избы по проекту инженера и архитектора М.Н. Литвинова,» | museum history page | S |
| 1953 | «ОБЕЛИСК с братской могилы воинов 1812 года, павших от ран в Бородинском сражении,» / «перенесен к Кутузовской избе с упраздненного Дорогомиловского кладбища.» | museum history page | S |
| 1962 | «С 1962 года это филиал музея-панорамы «Бородинская битва».» | История.РФ (the museum page gives 1962 only for the Panorama building) | S |
| 2012 | «В музее «Кутузовская изба» создана новая экспозиция «ИЗБА ВОЕННОГО СОВЕТА»» | museum history page | S |

- Address today: «Москва, Кутузовский проспект, д 38, стр. 2» (press release). The 1887 house stands «на месте бывшей избы» (1886 permission).
- **Size of the original or the rebuilt izba: not found.** Model it as the largest house of a Moscow-region village, with no number on screen.

## 3. The place

- **Fili was Naryshkin land.** БРЭ, «Нарышкин Лев Кириллович» (first publ. 2013): «Ему принадлежали, в частности, подмосковные сёла –
  Кунцево, Медведково, Троице-Лыково, Фили» https://bigenc.ru/c/naryshkin-lev-kirillovich-ecc8f6 (S, 1 reading).
- **Church of the Intercession at Fili:** same article: «В селе Фили по заказу Нарышкина построена (около 1690 – 1694) – один из наиболее ярких
  памятников .» — the linked church name is missing from the extracted text. S for the dates (c. 1690–1694); confirmed as a standing building.
  **Height: not found** (БРЭ «Покрова в Филях церковь» and the old BRE site refused). Visual reference: two photographs of 1959,
  «Moskau, Mariä-Schutz-und-Fürbitte-Kirche zu Fili», Mediathek, Institut für Kunst- und Bildgeschichte, HU Berlin, **CC BY-SA 4.0**, via
  Europeana `/626/item_3WJSILQURNNTYZ2J4MMTCASI2Q3AHXFN` and `/626/item_PPI77SFKZ5QWHBEPJMTSJ6DN637QGQV7`
  (https://rs.cms.hu-berlin.de/ikb_mediathek/pages/view.php?ref=3373 and …?ref=3374).
- **The army's position, 31 Aug – 1 Sept (12–13 Sept):**
  - Волконский, 1 Sept, after seeing Kutuzov «в 5 часов»: «отступают все войска на Поклонную гору к Филям» [142] (1 reading; S; confirmed
    as a same-day diary).
  - Fondation Napoléon: the council met «le lendemain de l'arrivée de l'armée russe à Fili (un petit village dans la banlieue ouest de
    Moscou),» (S).
  - Bennigsen's line «между Филями и Воробьевыми горами» (История.РФ) and «у стен Москвы» (БРЭ) — above, S.
  - Volkonsky's «на Поклонной горе драться нельзя» (base, S).
  - Bogdanovich's description of the position (т. 2) — not read (gap).
- **Distances (computed from coordinates already in the base, which are themselves unverified, U):** Kutuzov izba point (55.7395, 37.5137,
  v36 `fili`, taken from Wikipedia) → Kremlin (55.752, 37.6175): 6.6 km, bearing 78°; izba → Poklonnaya Gora (55.7317, 37.5061, v37):
  1.0 km, bearing 209°; Poklonnaya → Kremlin: 7.3 km. **The cartridge's Fili point (chapters/04-moscow.json: 55.7445, 37.4856) lies 1.8 km
  west of the izba point** — one of them must be fixed against a gazetteer (geonames.nga.mil is on the whitelist) before the scene is placed.
- **What one could see at dusk:** no source for 13 Sept. The nearest eyewitness view is the French one from the hill on 14 Sept about
  14:00 — Labaume p. 180, «par un temps superbe, un millier de clochers dorés» (base, S, mentioned). Bell towers on the eastern horizon at
  6–7 km in the 13 Sept dusk: reconstruction on that basis; say so on the card.
- **Dorogomilovo:** «Les troupes de Murat n'avaient pas atteint le district Dorogomilovo, à l'ouest, avant 14 heures le 14 septembre.»
  (Fondation Napoléon, S).

## 4. Weather and light

- **13 Sept (the council day): no weather record found.** Волконский's entries for 31 Aug – 2 Sept do not mention the weather (summary of the
  e-copy; S, one reading; a negative finding).
- **14 Sept:** fair and sunny, confirmed by two independent eyewitnesses (base): Labaume «par un temps superbe» (S) and Bourgogne «It was a
  beautiful summer's day; the sun was reflected on all the domes, spires, and gilded palaces» (V in base).
- **15 Sept evening:** calm, «le temps était fort calme» (Labaume p. 190, base S); a strong wind from the night of 15–16 Sept (base, `m-wind`).
- **For the scene:** a dry, clear, still late-summer evening on 13 Sept is a **reconstruction** from the 14 Sept accounts; the card must say
  «реконструкция по записям 14 сентября». Sunset to be computed by us.

## 5. The objects

| object | facts | source | mark / evidence |
|---|---|---|---|
| **Musket, infantry, model 1808** | «9 апреля 1808 г. был утвержден новый образец пехотного ружья.» «Оно имело калибр 17,78 мм, вес без штыка 4,4 кг и длину вместе с трехгранным штыком 189 см.» «Ствол длиной 114 см крепился к ложе с помощью подпружиненных латунных ложевых колец.» Front sight on the forward band; faceted breech. 1808/1812 variant «производили только на Тульском оружейном заводе» (in 1812), made «с 17 июня 1812 г. по 11 мая 1816 г.» «В 1812 г. ТОЗ вместе с частными фабрикантами изготовил около 127 000 ружей». Tula also reworked captured foreign muskets. | Пинк И. Б., «Сборные ружья тульского производства» (article, PDF on the Borodino museum site; no page numbers in the file); fn 19: Федоров В. Г. Вооружение русской армии за XIX столетие. СПб., 1911 [«Там же. С. 347»]; «История винтовки: От пищали до автомата. М., 1993. С. 13»; fn 8: Бескровный Л. Г. Русская армия и флот в XIX в. М., 1973. С. 279. https://www.borodino.ru/wp-content/uploads/2017/08/31_Pink.pdf | S / confirmed (archival and printed sources in the article) |
| — calibre in lines | 7 lines = 17,78 mm (1 line = 2,54 mm) | our conversion | reconstruction (arithmetic) |
| — open image | **none found** of a model-1808 musket in Met, Rijksmuseum or Europeana open records. Nearest Tula-made flintlock in open access: Met 788908, «Pair of Flintlock Pistols Made for Grand Duke Constantine Pavlovich», Tula Arms Factory, ca. 1801, Public Domain, https://www.metmuseum.org/art/collection/search/788908 (lock reference only, a luxury piece) | Met Collection API | S |
| **Infantry kiver, pattern 1812** | **no source read this session.** In the base: «кивер образца 1812 г.» exists for the Life Guard Hussars (Кольцов, Крамарева, Самара 2011, S); grenadier kivers got «мѣдною гренадою о трехъ огняхъ» in 1808 (Висковатов ч. 10 с. 211, V in base). Shape, date of the order, plate, chin scales for the infantry pattern 1812: U. | — | U |
| **Greatcoat (шинель)** | plate `visk-1314-grenadier-greatcoat-1809` (Висковатов ч. 10, Internet Archive scan of the prlib copy; reference use only); text not read | base manifest | captions only; U for cut and colour |
| **Bicorne with plume** | Officer's hat of Col. Е. А. Реад, Smolensk Historical Museum: «первая четверть XIX века», 24×53×17 см, «кожа, ткань, металл»; «Шляпа — двууголка — двурогая шляпа, пришедшая на смену более громоздкой и неудобной треуголке.»; «Сверху, правее центра шляпы, крепилась круглая кокарда из черного шелка.»; «Поверх кокарды шла узкая петлица с медной позолоченной пуговицей.»; «Над кокардой в шляпу вставлялся султан из черных петушиных перьев.» Reade fought at Borodino. https://ar.culture.ru/ru/subject/shlyapa-oficerskaya-e-a-reada | culture.ru (museum record) | S / confirmed (object) for an officer's hat. **A general's plume (colours) not found: U.** Plate `visk-1307` (general and staff officer of grenadier regiments 1807–1811) is the reference for a general. |
| **Staff map of Moscow's environs** | Which map Kutuzov's staff used at Fili: **no source**. Open candidates: (a) BnF, «[Carte des environs de Moscou] / [par M. Makhaev]», 18th c., 1 map 57,5 × 77 cm, GE DD-2987 (3044 B), https://gallica.bnf.fr/ark:/12148/btv1b53039368f; (b) BnF, «[Carte russe de Moscou et des environs]», 18th c., 77 × 56,5 cm, Arsenal EST-1513 (6), https://gallica.bnf.fr/ark:/12148/btv1b53202715r; (c) LoC, «Generalʹnaia Karta Moskovskoĭ Gubernii…», 1821, Military Topographical Depot, compiled and engraved by Col. V. P. Piadyshev, from his atlas of 60 maps, http://www.loc.gov/item/2018688654/ (LoC record page held by a bot check; rights not read). BnF rights per Europeana: «NoC-OKLR» (no copyright, other legal restrictions — Gallica's terms for commercial reuse). | Europeana API; LoC search API | S for the records; the map on the table: reconstruction |
| **Candle** | No source mentions candles at the council. Russian Museum on Kivshenko: «Кившенко с помощью освещения акцентирует внимание на лицах» (light, not its source). An evening council (Ермолов's 8 p.m.) implies artificial light. | — | reconstruction (say: tallow candles on the table, basis: evening hour; no text) |
| **Icon corner** | БРЭ «Русская печь» (red corner opposite the stove, icons and family valuables, seat of honour); museum exhibition (icons in the red corner); Tolstoy Museum record on the painting: «Заметное место на картине занимает красный угол — домашний алтарь с иконами, почетное место русской избы.» | above | S / reconstruction for the Frolov house |
| **The report** | Kutuzov's report of 4 (16) Sept, quoted in 1.6 | base | S / confirmed |

## 6. Kivshenko, «Военный совет в Филях в 1812 году»

- **Artist:** «Kivshenko A. D.», «1851, Count Sheremetev's stud farm near Venyova (Tula Province) - 1895, Heidelberg (Germany)» (Russian Museum).
- **Version 1 — Государственный Русский музей:** «Военный совет в Филях в 1812 году», 1880, «Холст, масло», «79,2 х 164», «Ж-4176»,
  «Пост.: 1923 из АХ». https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4176/index.php?lang=ru (S, 2 readings of the fields).
  The Tretyakov text says the first version «был написан в 1880 году для получения права на пенсионерскую поездку от Академии художеств».
- **Version 2 — Государственная Третьяковская галерея:** 1882, oil, «66,2 x 120,5», «Инв.1777», «Приобретено П.М. Третьяковым у автора. 1882».
  https://my.tretyakov.ru/app/masterpiece/21817 (S; tretyakovgallery.ru page refused the robot). «Известно большое количество авторских
  повторений работы и копий, исполненных другими художниками.»
- **A print:** Государственный музей Л. Н. Толстого, «бумага, печать», «26,5x40 см», «конец XIX века» (culture.ru record, S). Its text says the
  artist «написал две картины к 70-летию совета. Одна из них хранится в Русском музее, вторая — в Третьяковской галерее.» — the 70th
  anniversary is 1882, which does not fit the Russian Museum's date 1880: discrepancy, keep both dates with their sources.
- **Open-licence image: none found.** Met, LoC, Rijksmuseum: nothing. Europeana: only a Soviet postcard «Patriotic War of 1812: Military Council
  in Fili», ca. 1941, Blavatnik Archive, In Copyright. The painting itself is public domain by age (artist d. 1895), but an image from a Russian
  museum needs the museum's permission for a product for sale (CLAUDE.md §9). Neither museum page states a licence.
- **Composition (from the Tretyakov text, 1 reading, S; image not seen by me):** «На картине генерал-фельдмаршал Кутузов сидит в кресле у печи в
  расстегнутом мундире.» «За креслом художник изобразил полковника Кайсарова с записной книжкой в руках» «На лавке у окна, ближе к Кутузову,
  расположен генерал-лейтенант Коновницын» «рядом с ним генерал-лейтенанты Раевский и Остерман-Толстой» «В красный угол, в соответствии с текстом
  Толстого, художник поместил генерала от инфантерии – Барклая де Толли.» «Опершись руками на стол, встал со своего места генерал-майор Ермолов.»
  «В профиль изображены полковник Толь и генерал Беннигсен.» Malasha «изображенной в правой части картины». Tolstoy Museum record: «Фигура
  Михаила Кутузова показана слева, обособлено от остальных и развернута к зрителю.»
- **Where the painter follows documents and where not:**
  - Follows the Journal extract: Беннигсен, Барклай, Коновницын, Остерман-Толстой, Ермолов, Толь are present.
  - Follows two memoirs, not the Journal: Раевский.
  - Follows only Tolstoy: Кайсаров (Безотосный: Кайсаров appears only in the novel); Malasha (fictional, per the Tretyakov text);
    Барклай in the red corner «в соответствии с текстом Толстого».
  - The Russian Museum states the painter was not a witness and drew on «мастерское описание, данное Л. Н. Толстым в романе «Война и мир»».
  - Not named in the Tretyakov description: Дохтуров and Уваров (both in documents/memoirs) — check the image before modelling.
  - Interior (stove, bench by the window, red corner, table): the painter's and Tolstoy's; no 1812 description exists (§2.2).

## 7. «В это же время», 31 августа – 2 сентября (12–14 сентября) 1812

| when | where | what | source | mark |
|---|---|---|---|---|
| 31 Aug (12 Sept) | Москва | Rostopchin's broadsheet: «Я завтра рано еду к светлейшему князю, чтобы с ним переговорить, действовать и помогать войскам истреблять злодеев.» | `rostopchin-afisha-16-31-aug-1812`: Ростопчинские афиши 1812 года, СПб., 1889, № XVI, с. 48 | V in base, confirmed |
| until 31 Aug (12 Sept) | Можайск | Napoleon stays at Mozhaisk: «Napoléon y resta jusqu'au 12 septembre.» Bulletin 18 is dated «Mojaïsk, 12 septembre 1812» | Fondation Napoléon chronology; base `duel-src-early-borodino` (Napoléon, Œuvres, t. V, 1821) | S |
| late Aug – early Sept (o.s.) | Смоленская губерния, тыл | Davydov: «В каждом селении ворота были заперты; при них стояли стар и млад с вилами, кольями, топорами…» (dated by range only) | `davydov-vorota-zaperty`, Давыдов, Военные записки, 1982, с. 162 | S |
| night 1–2 (13–14) Sept | Москва | «La nuit du 13-14 septembre, Rostopchine fit évacuer aussi les 2 000 et quelques hommes de la brigade des pompiers» | Fondation Napoléon chronology | S, mentioned |
| 2 (14) Sept, morning | Москва | Волконский back in town: base `volkonsky-diary-moscow-2-sept` («Итак, 2-го город без полицыи…») | 1990 edition, с. 143 | S |
| 2 (14) Sept, ~14:00 | Поклонная гора / Дорогомилово | Murat's troops reach Dorogomilovo not before 14:00; Labaume's view of «un millier de clochers dorés» | Fondation Napoléon; `labaume-1814` p. 180 | S |

**Not found (leads, U):** Petersburg on 1–2 (13–14) Sept (news of Borodino, Kutuzov's promotion to field marshal of 30 Aug (11 Sept) — the
base's only source is Wikipedia); Spain (Wellington between Madrid and the siege of Burgos, which began 19 Sept); the United States (siege of
Fort Wayne lifted 12 Sept 1812); London; Paris. None has a checked source yet; the synchrony base (v39) has nothing outside Russia for
these days. The «правило трёх» for non-Russian regions is therefore not met for this scene.

## Gaps

1. **archive.org refused by the session proxy** (curl: `connect_rejected, HTTP 403 — this session's network settings don't allow this host`).
   Not retried and not reached by any other tool. Lost: Щукин, «Бумаги…», ч. I (1897), с. 95 (Kutuzov's report — base still S, not V);
   Богданович т. 2 (1859) on the position and the council; Ермолов, «Записки» (1863/1865); Михайловский-Данилевский, ч. 2; Висковатов ч. 10
   text on the kiver 1812 and the greatcoat; Ségur t. II, livre VIII, ch. III on Fili.
2. **imwerden.de refused by the proxy** — Ермолов, «Записки 1798–1826», М., 1991 (the edition Безотосный cites, pp. 200–205) and the 1990
   «Военные дневники». Not retried, not reached by another tool.
3. **api.openalex.org refused by the proxy** (one loop sent four requests before I saw the refusal; no further tries) — no DOI search.
4. **Robots / site errors (one try each):** prlib.ru (browser «Security Check»), runivers.ru (client_error; robots_disallowed for the 1812
   calendar), rusneb.ru (client_error), booksite.ru (client_error), old.bigenc.ru and bigenc.ru old-style URLs (robots / client_error),
   tretyakovgallery.ru (robots_disallowed), catalog.shm.ru (client_error), vm1.culture.ru (robots unreachable), vv1812.shpl.ru (http↔https
   redirect loop), www.loc.gov item pages (bot check «Just a moment…»; not attempted again), borodino.ru news page (empty).
5. **Page-length limit:** the fetch tool reads at most 120 000 characters, so the Panorama museum's «Словарь-справочник» PDF stopped at
   p. 31 (the Fili entries are later), tolstoy.ru т. 11 stopped in part 1, Durnovo's diary stopped at 27 May.
6. **Not found anywhere:** a real Malasha; any measurement of the original or the 1887 izba; a seating plan; candles; a general's plume colours;
   the infantry kiver 1812 description from a source; the church's height; weather on 13 Sept; an open-licence image of Kivshenko's painting;
   an open record of a model-1808 musket.
7. **Unverified details to fix before release:** the two Fili coordinates in the base (1.8 km apart); Barclay's «Сохранив Москву…» words (no
   primary); the Чуйкевич footnote for the «С потерянием Москвы…» words; Tolstoy's «Андрей Савостьянов», «в два часа», «внучка» (U).
8. **Hosts not on the whitelist used here:** my.tretyakov.ru (Tretyakov Gallery's own app; the gallery's main host refused the robot),
   militera.lib.ru (already used by the base for the 1990 diaries), rs.cms.hu-berlin.de (reached through Europeana). Decide whether to add
   `my.tretyakov.ru` to `whitelist.ts`.

## Source records (ready to become SourceRecord entries)

| id | kind | authorOrInstitution | title | year | url |
|---|---|---|---|---|---|
| `bezotosny-sovet-v-filyakh` | academic_monograph | В. М. Безотосный; Государственный Бородинский военно-исторический музей-заповедник (PDF) | Совет в Филях (статья; выходные данные сборника в файле не напечатаны) | — | https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf |
| `md-1840` | academic_monograph (facsimile) | А. И. Михайловский-Данилевский | Описание Отечественной войны 1812 года. Ч. 2. СПб., 1840 (pp. 285—290, 374—375 read on the page; leaf = page + 11) | 1840 | https://archive.org/details/opisanieotechestvennojvojny1812godapovy10 |
| `ermolov-1865` | memoir (facsimile) | А. П. Ермолов | Записки Алексея Петровича Ермолова. Ч. 1: 1801—1812. М., 1865 (pp. 210—211 read on the page; leaf = page + 3) | 1865 | https://archive.org/details/zapiskialeksejapetrovichaermolovach141 |
| `kutuzov-donesenie-1812-09-04` (base) | archival_doc | М. И. Кутузов | Донесение Александру I из д. Жилино, 4 сентября 1812 г. (цит. по Безотосному, с. 144) | 1812 | https://www.borodino.ru/wp-content/uploads/2021/12/13-Bezotosnyj.pdf |
| `dnevniki-1990-volkonsky` (base) | diary | Д. М. Волконский | Дневник. 1812–1814 гг. // 1812 год… Военные дневники / Сост. А. Г. Тартаковский. М.: Советская Россия, 1990 | 1990 | https://militera.lib.ru/db/1812/02.html |
| `md-zhurnal-1813` | diary | А. И. Михайловский-Данилевский | Журнал 1813 года // 1812 год… Военные дневники. М., 1990. С. 314 | 1990 | https://militera.lib.ru/db/1812/06.html |
| `fn-chrono-1812-2-fr` | academic_monograph | Fondation Napoléon (H. Davey-Wright; trad. I. Delage) | 1812 La Campagne de Russie : 2 : De Borodino à Moscou (chronologie) | 2012 | https://www.napoleon.org/histoire-des-2-empires/chronologies/1812-la-campagne-de-russie-2-de-borodino-a-moscou/ |
| `histrf-kratkii-kurs-fili` | academic_monograph | Российское военно-историческое общество, портал «История.РФ» | Краткий курс истории. Совет в Филях | — | https://history.ru/read/articles/kratkii-kurs-istorii-soviet-v-filiakh |
| `bre-kutuzov` | academic_monograph | Большая российская энциклопедия | Кутузов Михаил Илларионович | — | https://bigenc.ru/c/kutuzov-mikhail-illarionovich-081731 |
| `bre-1812` (base) | academic_monograph | Большая российская энциклопедия | Отечественная война 1812 | — | https://bigenc.ru/c/otechestvennaia-voina-1812-30a318 |
| `bre-naryshkin-lk` | academic_monograph | Большая российская энциклопедия | Нарышкин Лев Кириллович | 2013 | https://bigenc.ru/c/naryshkin-lev-kirillovich-ecc8f6 |
| `bre-russkaya-pech` | academic_monograph | Большая российская энциклопедия | Русская печь | — | https://bigenc.ru/c/russkaia-pech-bfcc41 |
| `panorama-history` | museum_catalog | Музей-панорама «Бородинская битва» | История музея (хронология: 1883, 1887, 1912, 1953, 2012) | — | https://www.1812panorama.ru/museum/history |
| `panorama-vekhi-izby` | museum_catalog | Музей-панорама «Бородинская битва» | Вехи истории «Кутузовской избы» (выставка) | — | https://1812panorama.ru/en/node/298 |
| `panorama-ki-press-2025` | museum_catalog | Музей-панорама «Бородинская битва» | Музей «Кутузовская изба». Изба Военного Совета. Начало XIX века. Пресс-релиз | 2025 | http://1812panorama.ru/sites/default/files/KI-press-2025.pdf |
| `panorama-den-izby` | museum_catalog | Музей-панорама «Бородинская битва» | День Кутузовской избы | — | https://1812panorama.ru/en/node/889 |
| `panorama-class-izba` | museum_catalog | Музей-панорама «Бородинская битва» | Кутузовская изба. Всякий дом хозяином держится (музейное занятие) | — | http://1812panorama.ru/visitors/museum-classes/kutuzovskaya-izba-vsyakiy-dom-hozyainom-derzhitsya |
| `tretyakov-savrasov-15100` | museum_catalog | Государственная Третьяковская галерея | А. К. Саврасов. Кутузовская изба в Филях. Этюд, 1860-е. Инв. 15100 | 1867 | https://my.tretyakov.ru/app/masterpiece/144120 |
| `tretyakov-kivshenko-1777` | museum_catalog | Государственная Третьяковская галерея | А. Д. Кившенко. Военный совет в Филях в 1812 году. 1882. Инв. 1777 | 1882 | https://my.tretyakov.ru/app/masterpiece/21817 |
| `rm-kivshenko-zh4176` | museum_catalog | Государственный Русский музей | А. Д. Кившенко. Военный совет в Филях в 1812 году. 1880. Ж-4176 | 1880 | https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4176/index.php?lang=ru |
| `tolstoy-museum-kivshenko-print` | museum_catalog | Государственный музей Л. Н. Толстого (Artefact, culture.ru) | Военный совет в Филях в 1812 году. Печать, конец XIX в. | — | https://ar.culture.ru/ru/subject/kivshenko |
| `smolensk-museum-read-hat` | museum_catalog | Смоленский исторический музей (Artefact, culture.ru) | Шляпа офицерская Е. А. Реада. Первая четверть XIX в. | — | https://ar.culture.ru/ru/subject/shlyapa-oficerskaya-e-a-reada |
| `pink-tula-muskets` | academic_monograph | И. Б. Пинк; Государственный Бородинский военно-исторический музей-заповедник (PDF) | Сборные ружья тульского производства | — | https://www.borodino.ru/wp-content/uploads/2017/08/31_Pink.pdf |
| `met-788908-tula-pistols` | museum_catalog | The Metropolitan Museum of Art | Pair of Flintlock Pistols Made for Grand Duke Constantine Pavlovich, Tula Arms Factory, ca. 1801 (2018.755.1, .2; Public Domain) | 1801 | https://www.metmuseum.org/art/collection/search/788908 |
| `bnf-makhaev-environs` | dataset (map) | Bibliothèque nationale de France (via Europeana) | [Carte des environs de Moscou] / [par M. Makhaev], XVIIIe s., GE DD-2987 (3044 B) | — | https://gallica.bnf.fr/ark:/12148/btv1b53039368f |
| `bnf-carte-russe-moscou` | dataset (map) | Bibliothèque nationale de France (via Europeana) | [Carte russe de Moscou et des environs], XVIIIe s., Arsenal EST-1513 (6) | — | https://gallica.bnf.fr/ark:/12148/btv1b53202715r |
| `loc-piadyshev-moscow-1821` | dataset (map) | Library of Congress, Geography and Map Division | Generalʹnaia Karta Moskovskoĭ Gubernii… (Military Topographical Depot; V. P. Piadyshev) | 1821 | http://www.loc.gov/item/2018688654/ |
| `hu-berlin-pokrov-fili-1959` | museum_catalog | Mediathek, Institut für Kunst- und Bildgeschichte, Humboldt-Universität zu Berlin (via Europeana; CC BY-SA 4.0) | Moskau, Mariä-Schutz-und-Fürbitte-Kirche zu Fili (2 photographs, 1959) | 1959 | https://rs.cms.hu-berlin.de/ikb_mediathek/pages/view.php?ref=3373 |
| `labaume-1814` (base) | memoir | Eugène Labaume | Relation circonstanciée de la campagne de Russie. Paris, 1814 | 1814 | https://archive.org/details/relationcircons00laba |
| `rostopchin-afishi-1889` (base) | archival_doc | Ф. В. Ростопчин; ред. В. И. Саитов | Ростопчинские афиши 1812 года. СПб., 1889 | 1889 | https://archive.org/details/rostopchinskieafishi1812goda66 |
| `davydov-zapiski-1982` (base) | memoir | Д. В. Давыдов | Дневник партизанских действий 1812 года // Военные записки. М., 1982 | 1982 | https://militera.lib.ru/memo/russian/davydov_dv/05.html |

- **Horses (22 Dec, B-6).** A horse tied beside each of the five carts on the street and three saddle horses at the fence west of the izba — ours: the sources read do not say how the generals came to the council.

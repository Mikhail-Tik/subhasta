// Each connection points to an individual museum record. "interpretation"
// and "exhibition-context" describe reading or display, not authorship.
/** @type {OnViewPerson[]} */
const OV_PEOPLE=[
  {
    "id": "alexander-pushkin",
    "name": [
      "Александр Пушкин",
      "Alexander Pushkin"
    ],
    "role": [
      "Поэт",
      "Poet"
    ],
    "links": [
      {
        "workId": "ru-repin-pushkin-study",
        "relation": [
          "Репин изобразил выступление Пушкина в Лицее 8 января 1815 года.",
          "Repin depicts Pushkin speaking at the Lyceum on 8 January 1815."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._aleksandr_pushkin_na_akte_v_licee_8_yanvarya_1815_goda._1910._zh-2776/index.php"
      },
      {
        "workId": "ru-aivazovsky-pushkin",
        "relation": [
          "Айвазовский поместил поэта на вершину Ай-Петри на рассвете.",
          "Aivazovsky places the poet on the summit of Ai-Petri at sunrise."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/ayvazovskiy_ik_as_pushkin_na_vershine_ay_petri_pri_voshode_solnca_1899_zh_11746/index.php"
      },
      {
        "workId": "ru-vrubel-prophet",
        "relation": [
          "Врубель иллюстрировал «Пророка» к столетию со дня рождения Пушкина.",
          "Vrubel illustrated The Prophet for the centenary of Pushkin’s birth."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/10593"
      },
      {
        "workId": "ru-lentulov-tverskoy",
        "relation": [
          "На бульваре у Лентулова виден памятник Пушкину.",
          "Pushkin’s monument stands on the boulevard in Lentulov’s painting."
        ],
        "kind": "monument",
        "url": "https://my.tretyakov.ru/app/masterpiece/16778"
      },
      {
        "workId": "ru-benois-feast-plague",
        "relation": [
          "Замысел декорации Бенуа восходит к «Пиру во время чумы», одной из четырёх «Маленьких трагедий» Пушкина.",
          "Benois drew on A Feast in Time of Plague, one of Pushkin’s four Little Tragedies, for this set design."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-2103/index.php"
      },
      {
        "workId": "ru-vrubel-seraph",
        "relation": [
          "Музей связывает образ серафима у Врубеля с пушкинским стихотворением «Пророк».",
          "The museum connects Vrubel’s seraph with Pushkin’s poem The Prophet."
        ],
        "kind": "interpretation",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m.a._shestikriliy_serafim._1904._zh-1838/index.php"
      },
      {
        "workId": "ru-kustodiev-stepan-razin",
        "relation": [
          "В комментарии к картине Кустодиева музей цитирует письмо Пушкина о Степане Разине.",
          "The museum quotes Pushkin’s letter about Stepan Razin in its commentary on Kustodiev’s painting."
        ],
        "kind": "interpretation",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-6170/index.php"
      }
    ]
  },
  {
    "id": "william-shakespeare",
    "name": [
      "Уильям Шекспир",
      "William Shakespeare"
    ],
    "role": [
      "Драматург",
      "Playwright"
    ],
    "links": [
      {
        "workId": "ru-vrubel-hamlet",
        "relation": [
          "Русский музей называет героев Врубеля в заглавии картины. В названии другой работы в Метрополитен-музее Офелия прямо связана с четвёртым действием «Гамлета» Шекспира.",
          "The Russian Museum names Vrubel’s characters in the painting’s title. The Met’s title for a separate print explicitly links Ophelia to Act IV of Shakespeare’s Hamlet."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._gamlet_i_ofeliya._1884._zh-1839/index.php",
        "contextWorkId": "met-376854"
      },
      {
        "workId": "met-337352",
        "relation": [
          "Делакруа выбрал разговор с Полонием из второго действия «Гамлета».",
          "Delacroix chose Hamlet’s exchange with Polonius in Act II."
        ],
        "kind": "literary-author",
        "url": "https://www.metmuseum.org/art/collection/search/337352"
      },
      {
        "workId": "met-436178",
        "relation": [
          "В трагедии Шекспира Гамлет замечает фигуру за занавесом во время разговора с матерью. Делакруа выбрал именно этот момент.",
          "In Shakespeare’s tragedy, Hamlet notices a figure behind the curtains as he speaks to his mother. Delacroix painted that moment."
        ],
        "kind": "literary-author",
        "url": "https://www.metmuseum.org/art/collection/search/436178"
      },
      {
        "workId": "met-376854",
        "relation": [
          "Гравюра Бартолоцци показывает Офелию из четвёртого действия «Гамлета».",
          "Bartolozzi’s engraving shows Ophelia in Act IV of Hamlet."
        ],
        "kind": "literary-author",
        "url": "https://www.metmuseum.org/art/collection/search/376854"
      },
      {
        "workId": "met-400327",
        "relation": [
          "Шейлок вошёл в серию Мортимера о двенадцати героях Шекспира.",
          "Mortimer included Shylock in his series of twelve Shakespearean characters."
        ],
        "kind": "literary-author",
        "url": "https://www.metmuseum.org/art/collection/search/400327"
      }
    ]
  },
  {
    "id": "nikolai-gogol",
    "name": [
      "Николай Гоголь",
      "Nikolai Gogol"
    ],
    "role": [
      "Писатель и критик",
      "Writer and critic"
    ],
    "links": [
      {
        "workId": "ru-bakst-nose",
        "relation": [
          "Бакст изобразил героя гоголевского «Носа» в Гостином дворе.",
          "Bakst pictured the title character of Gogol’s The Nose in Gostiny Dvor."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/20958"
      },
      {
        "workId": "ru-bryullov-pompeii",
        "relation": [
          "Описывая героев Брюллова, Русский музей цитирует отзыв Гоголя о картине.",
          "The Russian Museum quotes Gogol’s assessment of the painting when discussing Bryullov’s figures."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/zh_5084_bryullov_kp_posledniy_den_pompei/index.php"
      },
      {
        "workId": "ru-moller-gogol",
        "relation": [
          "Русский музей датирует этот портрет Гоголя началом 1840-х. В комментарии отдельно упомянут более ранний портрет 1840 года, проданный Третьякову.",
          "The Russian Museum dates this portrait of Gogol to the early 1840s. Its commentary separately mentions an earlier portrait dated 1840 that was sold to Tretyakov."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/moller_fa_portret_nvgogolya_nachalo_1840_h_zh_3476/index.php"
      },
      {
        "workId": "ru-bulgakova-gogol",
        "relation": [
          "В картине 1980 года Ольга Булгакова изображает писателя в окружении оживающих героев его прозы.",
          "Olga Bulgakova’s painting of 1980 shows the writer as characters from his stories come to life around him."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/bulgakova_o._v._nikolay_vasilevich_gogol._1980._zh-11267/index.php"
      },
      {
        "workId": "yar-mikeshin-viy",
        "relation": [
          "Михаил Микешин изобразил Хому Брута с ведьмой на плечах. В ярославской подписи Гоголь назван автором повести «Вий».",
          "Mikhail Mikeshin drew Khoma Brut carrying the witch on his shoulders. The Yaroslavl label credits Gogol as the author of the story Viy."
        ],
        "kind": "literary-author",
        "url": "https://yarartmuseum.ru/about/collections/illustration/#:~:text=%D0%A5%D0%BE%D0%BC%D0%B0%20%D0%91%D1%80%D1%83%D1%82%20%D1%81%20%D0%B2%D0%B5%D0%B4%D1%8C%D0%BC%D0%BE%D0%B9%20%D0%BD%D0%B0%20%D0%BF%D0%BB%D0%B5%D1%87%D0%B0%D1%85.%20%D0%98%D0%BB%D0%BB%D1%8E%D1%81%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F%20%D0%BA%20%D0%BF%D0%BE%D0%B2%D0%B5%D1%81%D1%82%D0%B8%20%D0%9D.%D0%92.%20%D0%93%D0%BE%D0%B3%D0%BE%D0%BB%D1%8F%20%C2%AB%D0%92%D0%B8%D0%B9%C2%BB."
      }
    ]
  },
  {
    "id": "alexander-blok",
    "name": [
      "Александр Блок",
      "Alexander Blok"
    ],
    "role": [
      "Поэт",
      "Poet"
    ],
    "links": [
      {
        "workId": "ru-somov-blok",
        "relation": [
          "Сомов создал портрет Блока для журнала «Золотое руно».",
          "Somov made this portrait of Blok for the journal The Golden Fleece."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/10449"
      },
      {
        "workId": "ru-larionov-twelve",
        "relation": [
          "Ларионов нарисовал Ваньку и Катьку из поэмы Блока «Двенадцать».",
          "Larionov drew Vanka and Katka from Blok’s poem The Twelve."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/8950"
      },
      {
        "workId": "ru-bakst-stranger",
        "relation": [
          "Сын Бакста связал лист со стихотворением Блока, но оставил открытым вопрос об иллюстрации.",
          "Bakst’s son linked the sheet to Blok’s poem but left open whether it was intended as an illustration."
        ],
        "kind": "interpretation",
        "url": "https://my.tretyakov.ru/app/masterpiece/21125"
      },
      {
        "workId": "ru-samokhvalov-blok",
        "relation": [
          "Блок изображён на пикете. Самохвалов вспоминал, что видел поэта на литературном вечере, но лично с ним знаком не был.",
          "Blok appears on the picket line. Samokhvalov recalled seeing the poet at a reading and explicitly said he did not know him personally."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/samohvalov_a._n._aleksandr_blok_v_rabochem_pikete._1964._zh-8165/index.php"
      }
    ]
  },
  {
    "id": "mikhail-lermontov",
    "name": [
      "Михаил Лермонтов",
      "Mikhail Lermontov"
    ],
    "role": [
      "Поэт и прозаик",
      "Poet and novelist"
    ],
    "links": [
      {
        "workId": "ru-vrubel-princess-mary",
        "relation": [
          "Врубель иллюстрировал сцену у источника из «Героя нашего времени» Лермонтова.",
          "Vrubel illustrated the scene at the spring from Lermontov’s A Hero of Our Time."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/10599"
      },
      {
        "workId": "ru-vrubel-flying-demon",
        "relation": [
          "Русский музей включил картину в раздел о поэме Лермонтова «Демон».",
          "The Russian Museum placed this painting in the section devoted to Lermontov’s poem The Demon."
        ],
        "kind": "exhibition-context",
        "url": "https://rusmuseumvrm.ru/data/vtours/vrubel/items/zh_1846/index.php"
      }
    ]
  },
  {
    "id": "alexander-ostrovsky",
    "name": [
      "Александр Островский",
      "Alexander Ostrovsky"
    ],
    "role": [
      "Драматург",
      "Playwright"
    ],
    "links": [
      {
        "workId": "ru-perov-ostrovsky",
        "relation": [
          "Перов написал портрет драматурга в 1871 году.",
          "Perov painted the playwright’s portrait in 1871."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/8406"
      },
      {
        "workId": "ru-kustodiev-katerina",
        "relation": [
          "Кустодиев придумал костюм Катерины для неосуществлённой постановки «Грозы» Островского.",
          "Kustodiev designed Katerina’s costume for an unrealised production of Ostrovsky’s The Storm."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/9037"
      },
      {
        "workId": "ru-vasnetsov-snow-maiden",
        "relation": [
          "Сюжет Васнецову подсказал домашний спектакль по пьесе Островского.",
          "A private performance of Ostrovsky’s play inspired Vasnetsov’s painting."
        ],
        "kind": "literary-author",
        "url": "https://my.tretyakov.ru/app/masterpiece/10898"
      }
    ]
  },
  {
    "id": "moliere",
    "name": [
      "Мольер",
      "Molière"
    ],
    "role": [
      "Драматург",
      "Playwright"
    ],
    "links": [
      {
        "workId": "ru-golovin-don-juan",
        "relation": [
          "Общий вид сцены для «Дон-Жуана» Мольера в Александринском театре.",
          "A view of the whole stage for Molière’s Don Juan at the Alexandrinsky Theatre."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._eskiz_dekoraciy_k_komedii_zh._b._molera_don-zhuan_dlya_aleksandrinskogo_teatra._obsch/index.php"
      },
      {
        "workId": "ru-golovin-seaside",
        "relation": [
          "Деревня у моря в первом действии «Дон-Жуана» Мольера.",
          "The seaside village in Act I of Molière’s Don Juan."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._derevnya_na_beregu_morya._deystvie_i._1910._zh-1936/index.php"
      },
      {
        "workId": "ru-golovin-dining-room",
        "relation": [
          "Для четвёртого действия комедии Мольера Головин спроектировал столовую Дон Жуана.",
          "Golovin designed Don Juan’s dining room for Act IV of Molière’s comedy."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._stolovaya_u_don-zhuana._1910._zh-1934/index.php"
      }
    ]
  },
  {
    "id": "leo-tolstoy",
    "name": [
      "Лев Толстой",
      "Leo Tolstoy"
    ],
    "role": [
      "Писатель",
      "Writer"
    ],
    "links": [
      {
        "workId": "ru-kramskoy-tolstoy",
        "relation": [
          "Крамской написал этот портрет Толстого в Ясной Поляне. Его купил Третьяков.",
          "Kramskoy painted Tolstoy at Yasnaya Polyana. Tretyakov bought this portrait."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/8459"
      },
      {
        "workId": "ru-repin-tolstoy-barefoot",
        "relation": [
          "Репин изобразил Толстого босым на портрете 1901 года.",
          "Repin portrayed Tolstoy barefoot in 1901."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._lev_tolstoy_bosoy._1901._zh-4010/index.php"
      }
    ]
  },
  {
    "id": "maxim-gorky",
    "name": [
      "Максим Горький",
      "Maxim Gorky"
    ],
    "role": [
      "Писатель",
      "Writer"
    ],
    "links": [
      {
        "workId": "ru-repin-gorky",
        "relation": [
          "До отъезда Горького Репин успел провести два портретных сеанса.",
          "Gorky sat for Repin twice before leaving."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_m._gorkogo._1899._zh-8471/index.php"
      },
      {
        "workId": "ru-kuptsov-maxim-gorky",
        "relation": [
          "Имя Горького носит самолёт АНТ-20 на картине Купцова.",
          "The ANT-20 aircraft in Kuptsov’s painting bears Gorky’s name."
        ],
        "kind": "namesake",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kupcov_vv_ant_20_maksim_gorkiy_1934_zhb_1057/index.php"
      }
    ]
  },
  {
    "id": "vsevolod-meyerhold",
    "name": [
      "Всеволод Мейерхольд",
      "Vsevolod Meyerhold"
    ],
    "role": [
      "Театральный режиссёр",
      "Theatre director"
    ],
    "links": [
      {
        "workId": "ru-grigoriev-meyerhold",
        "relation": [
          "Григорьев изобразил режиссёра в 1916 году. Музей отмечает мотив двойника.",
          "Grigoriev portrayed the director in 1916. The museum draws attention to the motif of a double."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_5823/index.php"
      },
      {
        "workId": "ru-lissitzky-stage-plan",
        "relation": [
          "Лисицкий начертил план сцены для спектакля «Хочу ребенка» в театре Мейерхольда.",
          "Lissitzky drew this stage plan for I Want a Child at Meyerhold’s theatre."
        ],
        "kind": "theatre",
        "url": "https://my.tretyakov.ru/app/masterpiece/9067"
      },
      {
        "workId": "ru-golovin-seville",
        "relation": [
          "Мейерхольд поставил «Кармен» в Мариинском театре. Головин придумал для первого действия улицу Севильи.",
          "Meyerhold directed Carmen at the Mariinsky Theatre. Golovin designed a street in Seville for Act I."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ulica_sevili._deystvie_i._1908._zh-4347/index.php"
      }
    ]
  },
  {
    "id": "feodor-chaliapin",
    "name": [
      "Фёдор Шаляпин",
      "Feodor Chaliapin"
    ],
    "role": [
      "Оперный певец",
      "Opera singer"
    ],
    "links": [
      {
        "workId": "ru-korovin-chaliapin-tretyakov",
        "relation": [
          "В 1905 году Коровин изобразил Шаляпина за чтением у окна в Отрадине.",
          "Korovin painted Chaliapin reading by a window in Otradino in 1905."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/10809"
      },
      {
        "workId": "ru-korovin-chaliapin",
        "relation": [
          "Горизонтальный портрет певца Коровин написал в Виши в 1911 году.",
          "Korovin painted this horizontal portrait of the singer in Vichy in 1911."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._portret_artista_f._i._shalyapina._1911._zh-4332/index.php"
      },
      {
        "workId": "ru-kustodiev-chaliapin",
        "relation": [
          "Кустодиев повторил портрет Шаляпина в меньшем формате в 1922 году.",
          "Kustodiev made a smaller version of his portrait of Chaliapin in 1922."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1869/index.php"
      },
      {
        "workId": "ru-roerich-polovtsian",
        "relation": [
          "В описании эскиза 1909 года музей вспоминает полную лондонскую постановку «Князя Игоря» 1914 года. Шаляпин пел Кончака.",
          "The entry for the 1909 design recalls the full 1914 London production of Prince Igor. Chaliapin sang Konchak."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poloveckiy_stan._1909._zh-1983/index.php"
      }
    ]
  },
  {
    "id": "la-goulue",
    "name": [
      "Ла Гулю",
      "La Goulue"
    ],
    "role": [
      "Танцовщица",
      "Dancer"
    ],
    "links": [
      {
        "workId": "met-333990",
        "relation": [
          "Тулуз-Лотрек поместил Ла Гулю в белой юбке на афишу «Мулен Руж».",
          "Toulouse-Lautrec featured La Goulue in a white skirt on his Moulin Rouge poster."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333990"
      },
      {
        "workId": "met-334065",
        "relation": [
          "В названии литографии 1892 года вместе с Ла Гулю упомянута её сестра.",
          "The title of this 1892 lithograph names La Goulue alongside her sister."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/334065"
      }
    ]
  },
  {
    "id": "nikolai-rimsky-korsakov",
    "name": [
      "Николай Римский-Корсаков",
      "Nikolai Rimsky-Korsakov"
    ],
    "role": [
      "Композитор",
      "Composer"
    ],
    "links": [
      {
        "workId": "ru-korovin-berendeys",
        "relation": [
          "Коровин придумал декорацию к «Снегурочке» Римского-Корсакова для Большого театра.",
          "Korovin designed this set for Rimsky-Korsakov’s The Snow Maiden at the Bolshoi."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._posad_berendeev._1914._zh-2009/index.php"
      },
      {
        "workId": "met-492554",
        "relation": [
          "В выставочной истории листа Бенуа указано третье действие «Золотого петушка» Римского-Корсакова.",
          "The exhibition record places Benois’s design in Act III of Rimsky-Korsakov’s The Golden Cockerel."
        ],
        "kind": "composer",
        "url": "https://www.metmuseum.org/art/collection/search/492554"
      },
      {
        "workId": "ru-vrubel-swan-princess",
        "relation": [
          "Врубель писал эту самостоятельную картину во время работы над оформлением оперы Римского-Корсакова.",
          "Vrubel painted this independent canvas while designing a production of an opera by Rimsky-Korsakov."
        ],
        "kind": "production-context",
        "url": "https://my.tretyakov.ru/app/masterpiece/8395"
      },
      {
        "workId": "yar-roerich-yarilo",
        "kind": "composer",
        "url": "https://yarartmuseum.ru/about/collections/illustration/#:~:text=%D0%AF%D1%80%D0%B8%D0%BB%D0%B8%D0%BD%D0%B0%20%D0%B4%D0%BE%D0%BB%D0%B8%D0%BD%D0%B0.%20%D0%AD%D1%81%D0%BA%D0%B8%D0%B7%20%D0%B4%D0%B5%D0%BA%D0%BE%D1%80%D0%B0%D1%86%D0%B8%D0%B8%20%D0%BA%20%D0%BE%D0%BF%D0%B5%D1%80%D0%B5%20%D0%9D.%D0%90.%20%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE%2D%D0%9A%D0%BE%D1%80%D1%81%D0%B0%D0%BA%D0%BE%D0%B2%D0%B0%20%C2%AB%D0%A1%D0%BD%D0%B5%D0%B3%D1%83%D1%80%D0%BE%D1%87%D0%BA%D0%B0%C2%BB.",
        "relation": [
          "В названии эскиза Ярославский художественный музей указывает оперу Римского-Корсакова «Снегурочка».",
          "The Yaroslavl Art Museum names Rimsky-Korsakov’s opera The Snow Maiden in the title of this set design."
        ]
      }
    ]
  },
  {
    "id": "sergei-prokofiev",
    "name": [
      "Сергей Прокофьев",
      "Sergei Prokofiev"
    ],
    "role": [
      "Композитор",
      "Composer"
    ],
    "links": [
      {
        "workId": "ru-larionov-matchmaker",
        "relation": [
          "Прокофьев написал музыку к балету «Шут». Ларионов разработал костюм Свахи в 1915 году.",
          "Prokofiev wrote the score for Chout. Larionov designed the Matchmaker’s costume in 1915."
        ],
        "kind": "composer",
        "url": "https://my.tretyakov.ru/app/masterpiece/8949"
      },
      {
        "workId": "ru-larionov-soldier",
        "relation": [
          "Солдат — персонаж балета Прокофьева «Шут», премьера которого состоялась в Париже в 1921 году.",
          "The Soldier is a character in Prokofiev’s ballet Chout, which premiered in Paris in 1921."
        ],
        "kind": "composer",
        "url": "https://my.tretyakov.ru/app/masterpiece/8952"
      }
    ]
  },
  {
    "id": "alexander-borodin",
    "name": [
      "Александр Бородин",
      "Alexander Borodin"
    ],
    "role": [
      "Композитор и химик",
      "Composer and chemist"
    ],
    "links": [
      {
        "workId": "ru-repin-borodin",
        "relation": [
          "Репин написал посмертный портрет Бородина в 1888 году.",
          "Repin painted this posthumous portrait of Borodin in 1888."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_kompozitora_i_uchenogo-himika_a._p._borodina._1888._zh-4011/index.php"
      },
      {
        "workId": "ru-roerich-polovtsian",
        "relation": [
          "Рерих создал декорацию к «Половецким пляскам» из оперы Бородина «Князь Игорь».",
          "Roerich designed the set for the Polovtsian Dances from Borodin’s Prince Igor."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poloveckiy_stan._1909._zh-1983/index.php"
      }
    ]
  },
  {
    "id": "georges-bizet",
    "name": [
      "Жорж Бизе",
      "Georges Bizet"
    ],
    "role": [
      "Композитор",
      "Composer"
    ],
    "links": [
      {
        "workId": "ru-golovin-seville",
        "relation": [
          "Улица Севильи у Головина — декорация к первому действию оперы Бизе «Кармен».",
          "Golovin’s Seville street is a set for Act I of Bizet’s Carmen."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ulica_sevili._deystvie_i._1908._zh-4347/index.php"
      },
      {
        "workId": "ru-golovin-tavern",
        "relation": [
          "Кабачок Лилас-Пастья появляется во втором действии «Кармен» Бизе в Мариинском театре.",
          "Lillas Pastia’s tavern appears in Act II of the Mariinsky staging of Bizet’s Carmen."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._kabachok_lilas-pastya._deystvie_2-e._1908._zh-1939/index.php"
      }
    ]
  },
  {
    "id": "alexander-dargomyzhsky",
    "name": [
      "Александр Даргомыжский",
      "Alexander Dargomyzhsky"
    ],
    "role": [
      "Композитор",
      "Composer"
    ],
    "links": [
      {
        "workId": "ru-golovin-madrid",
        "relation": [
          "Декорация для первого действия оперы Даргомыжского «Каменный гость».",
          "A set for Act I of Dargomyzhsky’s opera The Stone Guest."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._u_sten_madrida._deystvie_i._1917._zh-1941/index.php"
      },
      {
        "workId": "ru-golovin-commander",
        "relation": [
          "Головин спроектировал могилу командора для третьего действия оперы Даргомыжского.",
          "Golovin designed the Commander’s tomb for Act III of Dargomyzhsky’s opera."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._mogila_komandora._1917._zh-1940/index.php"
      }
    ]
  },
  {
    "id": "alexander-benois",
    "name": [
      "Александр Бенуа",
      "Alexander Benois"
    ],
    "role": [
      "Художник и сценограф",
      "Artist and stage designer"
    ],
    "links": [
      {
        "workId": "ru-ivanov-benois",
        "relation": [
          "Сергей Иванов написал портрет Бенуа в 1944 году.",
          "Sergei Ivanov painted this portrait of Benois in 1944."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-10561/index.php"
      },
      {
        "workId": "ru-benois-comedy",
        "relation": [
          "Бенуа перенёс действие «Итальянской комедии» в Версаль времён Людовика XIV.",
          "Benois set Italian Comedy in the Versailles of Louis XIV."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/benua_an_italyanskaya_komediya_1906_zh_2102/index.php"
      },
      {
        "workId": "met-492554",
        "relation": [
          "Бенуа спроектировал городскую площадь для «Золотого петушка».",
          "Benois designed the town square for The Golden Cockerel."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/492554"
      },
      {
        "workId": "ru-serebryakova-snowflakes",
        "relation": [
          "По данным музея, Бенуа помог своей племяннице Зинаиде Серебряковой попасть за кулисы.",
          "The museum credits Benois with helping his niece Zinaida Serebryakova get backstage."
        ],
        "kind": "backstage-access",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serebryakova_z._e._baletnaya_ubornaya._snezhinki_balet_p.i.chaykovskogo_schelkunchik._1923._zh-8427/index.php"
      },
      {
        "workId": "ru-benois-feast-plague",
        "relation": [
          "Бенуа наметил пастелью городскую декорацию к «Пиру во время чумы». Рисунок датирован 1914 годом.",
          "Benois sketched a city setting in pastel for A Feast in Time of Plague. The design is dated 1914."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-2103/index.php"
      },
      {
        "workId": "ru-benois-harlequinade",
        "relation": [
          "Бенуа создал «Арлекинаду» темперой на бумаге, наклеенной на картон. Музей называет работу фантазией на тему комедии масок.",
          "Benois painted Harlequinade in tempera on paper laid on cardboard. The museum calls it a fantasy on the commedia dell’arte."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/a_benua/items/zh-2133/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-dream",
        "relation": [
          "Александр Бенуа высоко оценил цельность форм и строгий рисунок в картине Петрова-Водкина «Сон».",
          "Alexandre Benois praised the unity of form and disciplined drawing in Petrov-Vodkin’s Dream."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._son._1910._zhb-1242/index.php"
      }
    ]
  },
  {
    "id": "leon-bakst",
    "name": [
      "Лев Бакст",
      "Léon Bakst"
    ],
    "role": [
      "Художник и сценограф",
      "Artist and stage designer"
    ],
    "links": [
      {
        "workId": "ru-bakst-nose",
        "relation": [
          "Бакст соединил гуашь с акварелью в сцене из повести Гоголя.",
          "Bakst combined gouache and watercolour in this scene from Gogol’s story."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/20958"
      },
      {
        "workId": "ru-bakst-gritsenko-portrait",
        "relation": [
          "Бакст написал погрудный портрет Гриценко-Бакст в чёрном.",
          "Bakst portrayed Gritsenko-Bakst in black in this bust-length portrait."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/20400"
      },
      {
        "workId": "met-335002",
        "relation": [
          "Бакст написал акварельный эскиз пейзажа для балета «Дафнис и Хлоя».",
          "Bakst designed this watercolour landscape for the ballet Daphnis and Chloé."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/335002"
      },
      {
        "workId": "met-334999",
        "relation": [
          "Для «Дафниса и Хлои» Бакст придумал узорчатую тунику юного разбойника.",
          "Bakst designed the young brigand’s patterned tunic for Daphnis and Chloé."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/334999"
      },
      {
        "workId": "met-335000",
        "relation": [
          "Бакст разработал для Вацлава Нижинского костюм Искендера из балета «Пери».",
          "Bakst designed a costume for Vaslav Nijinsky as Iksender in La Péri."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/335000"
      },
      {
        "workId": "met-698631",
        "relation": [
          "Для балета «Дафнис и Хлоя» Бакст нарисовал костюм крестьянки.",
          "Bakst drew a village woman’s costume for Daphnis and Chloé."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/698631"
      },
      {
        "workId": "met-698632",
        "relation": [
          "В описании эскиза к «Шехеразаде» Баксту приписан костюм первого евнуха.",
          "The Met identifies this as Bakst’s costume study for the first eunuch in Schéhérazade."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/698632"
      },
      {
        "workId": "met-698634",
        "relation": [
          "Бакст спроектировал для «Клеопатры» кушетку. Надпись на рисунке связывает предмет с парижской постановкой.",
          "Bakst designed a daybed for Cleopatra. The inscription links it to the Paris production."
        ],
        "kind": "designer",
        "url": "https://www.metmuseum.org/art/collection/search/698634"
      },
      {
        "workId": "met-489364",
        "relation": [
          "В 1917 году Бакст выполнил портрет Иды Рубинштейн на бумаге, наклеенной на холст.",
          "Bakst’s 1917 portrait of Ida Rubinstein is on paper mounted on canvas."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/489364"
      },
      {
        "workId": "ru-petrov-vodkin-dream",
        "relation": [
          "В споре вокруг «Сна» Бакст и Александр Бенуа разделили высокую оценку рисунка Петрова-Водкина.",
          "In the debate over Dream, Bakst and Alexandre Benois both praised Petrov-Vodkin’s draughtsmanship."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._son._1910._zhb-1242/index.php"
      },
      {
        "workId": "ru-bakst-gippius",
        "relation": [
          "Бакст подклеил к листу полосу бумаги, чтобы подчеркнуть длину ног Гиппиус.",
          "Bakst attached a strip of paper to the sheet to emphasise the length of Gippius’s legs."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/21537"
      }
    ]
  },
  {
    "id": "alexander-golovin",
    "name": [
      "Александр Головин",
      "Alexander Golovin"
    ],
    "role": [
      "Художник и сценограф",
      "Artist and stage designer"
    ],
    "links": [
      {
        "workId": "ru-golovin-kankrin",
        "relation": [
          "Головин написал портрет Владимира Канкрина, служившего в Конторе императорских театров.",
          "Golovin portrayed Vladimir Kankrin, an official of the Imperial Theatres Office."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._portret_vladimira_kankrina._1909._zh-1931/index.php"
      },
      {
        "workId": "ru-golovin-seville",
        "relation": [
          "Для «Кармен» Головин изобразил улицу Севильи темперой на бумаге.",
          "Golovin used tempera on paper for his Seville street in Carmen."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._ulica_sevili._deystvie_i._1908._zh-4347/index.php"
      },
      {
        "workId": "ru-golovin-madrid",
        "relation": [
          "В эскизе декорации к «Каменному гостю» Головин писал маслом по фанере.",
          "Golovin painted this set design for The Stone Guest in oils on plywood."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._u_sten_madrida._deystvie_i._1917._zh-1941/index.php"
      },
      {
        "workId": "ru-golovin-dining-room",
        "relation": [
          "Головин оформил столовую Дон Жуана для постановки комедии Мольера.",
          "Golovin designed Don Juan’s dining room for a production of Molière’s play."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._stolovaya_u_don-zhuana._1910._zh-1934/index.php"
      },
      {
        "workId": "ru-golovin-tavern",
        "relation": [
          "Для второго действия «Кармен» Головин изобразил кабачок Лилас-Пастья.",
          "Golovin depicted Lillas Pastia’s tavern for Act II of Carmen."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._kabachok_lilas-pastya._deystvie_2-e._1908._zh-1939/index.php"
      },
      {
        "workId": "ru-golovin-commander",
        "relation": [
          "Головин создал эскиз «Могила командора» для третьего действия оперы Даргомыжского «Каменный гость».",
          "Golovin designed The Commander’s Tomb for Act III of Dargomyzhsky’s opera The Stone Guest."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._mogila_komandora._1917._zh-1940/index.php"
      },
      {
        "workId": "ru-golovin-don-juan",
        "relation": [
          "В 1910 году Головин подготовил эскиз декораций к «Дон-Жуану» Мольера для Александринского театра.",
          "In 1910 Golovin designed a set for Molière’s Don Juan at the Alexandrinsky Theatre."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/golovin_a._ya._eskiz_dekoraciy_k_komedii_zh._b._molera_don-zhuan_dlya_aleksandrinskogo_teatra._obsch/index.php"
      }
    ]
  },
  {
    "id": "johann-wolfgang-von-goethe",
    "name": [
      "Иоганн Вольфганг Гёте",
      "Johann Wolfgang von Goethe"
    ],
    "role": [
      "Поэт и драматург",
      "Poet and playwright"
    ],
    "links": [
      {
        "workId": "met-336615",
        "relation": [
          "Делакруа выбрал сцену из «Фауста» Гёте, где Мефистофель представляется Марте.",
          "Delacroix chose the scene in Goethe’s Faust where Mephistopheles introduces himself to Martha."
        ],
        "kind": "literary-author",
        "url": "https://www.metmuseum.org/art/collection/search/336615"
      },
      {
        "workId": "paris-gdut1822",
        "relation": [
          "В этой иллюстрации к трагедии Гёте Фауст ещё один в кабинете. Встреча с Мефистофелем впереди.",
          "In this illustration to Goethe’s tragedy, Faust is still alone in his study. He has yet to meet Mephistopheles."
        ],
        "kind": "literary-author",
        "url": "https://www.petitpalais.paris.fr/explorer/collections/panorama-des-collections/xixe-siecle/faust-dans-son-cabinet"
      },
      {
        "workId": "met-343205",
        "relation": [
          "По предположению Метрополитен-музея, Бонингтон изобразил Фауста и Маргариту из трагедии Гёте.",
          "The Met suggests that Bonington may have depicted Faust and Marguerite from Goethe’s tragedy."
        ],
        "kind": "interpretation",
        "url": "https://www.metmuseum.org/art/collection/search/343205"
      }
    ]
  },
  {
    "id": "edouard-manet",
    "name": [
      "Эдуард Мане",
      "Édouard Manet"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-333812",
        "relation": [
          "Дега нарисовал профиль Мане. У Мане растрепались волосы, когда он снял шляпу.",
          "Degas drew Manet in profile. Taking off his hat had tousled Manet’s hair."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333812"
      },
      {
        "workId": "met-333813",
        "relation": [
          "Мане сидит со шляпой в руке. Дега готовил офорт с его портретом.",
          "Manet sits with his hat in his hand as Degas studies him for an etched portrait."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333813"
      },
      {
        "workId": "met-333814",
        "relation": [
          "Дега зарисовал Мане среди зрителей на скачках.",
          "Degas sketched Manet among the spectators at the races."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333814"
      },
      {
        "workId": "met-436944",
        "relation": [
          "Мане написал «Испанского певца» в 1860 году. Через год картина принесла ему успех на Салоне.",
          "Manet painted The Spanish Singer in 1860. A year later it won him acclaim at the Salon."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436944"
      },
      {
        "workId": "met-436947",
        "relation": [
          "Мане написал эту сцену в лодке в Аржантёе в 1874 году.",
          "Manet painted this boating scene in Argenteuil in 1874."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436947"
      },
      {
        "workId": "met-436964",
        "relation": [
          "Мане изобразил свою модель Викторину Мёран в образе молодой дамы.",
          "Manet portrayed his model Victorine Meurent as the young lady."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436964"
      },
      {
        "workId": "met-437160",
        "relation": [
          "В описании этой картины Моризо Метрополитен-музей сопоставляет её манеру письма с мазком Мане.",
          "In its account of this painting by Morisot, The Met compares her handling of paint with Manet’s brushwork."
        ],
        "kind": "interpretation",
        "url": "https://www.metmuseum.org/art/collection/search/437160"
      },
      {
        "workId": "ru-manet-guinguette",
        "relation": [
          "В каталоге ГМИИ работа Мане Ж-3443 носит короткое название «Кабачок».",
          "The Pushkin Museum lists Manet’s La Guinguette as Ж-3443 under the Russian title «Кабачок»."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78191"
      }
    ]
  },
  {
    "id": "edgar-degas",
    "name": [
      "Эдгар Дега",
      "Edgar Degas"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "met-333812",
        "relation": [
          "Дега рисовал профиль Мане чёрным мелом на розовой бумаге, теперь выцветшей.",
          "Degas drew Manet’s profile in black chalk on pink paper that has since faded."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333812"
      },
      {
        "workId": "met-333813",
        "relation": [
          "Этот рисунок Дега входит в число подготовительных этюдов к офорту с портретом Мане.",
          "Degas made this drawing as one of the studies for his etched portrait of Manet."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333813"
      },
      {
        "workId": "met-333814",
        "relation": [
          "В зарисовке Мане на скачках Дега сочетал графит и чёрный мел.",
          "Degas combined graphite and black chalk in this drawing of Manet at the races."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333814"
      },
      {
        "workId": "met-333807",
        "relation": [
          "Для пастельного этюда скрипача Дега взял оборот рекламы книжного магазина.",
          "Degas used the back of a bookseller’s advertisement for this pastel study of a violinist."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333807"
      },
      {
        "workId": "met-436132",
        "relation": [
          "К фигуре скрипача в «Уроке танца» Дега сделал отдельный пастельный этюд. Обе работы хранятся в Метрополитен-музее.",
          "Degas made a separate pastel study of the violinist in The Dance Lesson. The Met holds both works."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436132"
      },
      {
        "workId": "met-333942",
        "relation": [
          "Дега вернулся к фигуре танцовщицы, поправляющей туфлю, в «Репетиции балета на сцене».",
          "Degas returned to this figure adjusting her slipper in a painting of a stage rehearsal."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333942"
      },
      {
        "workId": "met-436155",
        "relation": [
          "Дега создал три близких варианта этой репетиции балета.",
          "Degas made three closely related versions of this ballet rehearsal."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436155"
      },
      {
        "workId": "met-436126",
        "relation": [
          "В пастели «У модистки» Дега изобразил покупательницу. Ему позировала Мэри Кассат.",
          "For the customer in Degas’s pastel At the Milliner’s, Mary Cassatt posed as the model."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436126"
      },
      {
        "workId": "met-436149",
        "relation": [
          "Дега изобразил старшую сестру Берты Моризо в гостиной парижского дома её семьи. Портрет остался незавершённым.",
          "Degas depicted Berthe Morisot’s eldest sister in the living room of her family’s Paris home. The portrait remains unfinished."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436149"
      },
      {
        "workId": "met-436142",
        "relation": [
          "В 1879 году Дега изобразил танцовщиц на шёлковой основе веера. Среди владельцев этой работы музей называет Мэри Кассат.",
          "In 1879 Degas painted dancers on a silk fan mount. The Met names Mary Cassatt as one of its owners."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436142"
      },
      {
        "workId": "met-436139",
        "relation": [
          "В «Танцовщицах у станка» Дега повторил очертания лейки в позе танцовщицы справа.",
          "In Dancers Practicing at the Barre, Degas echoed the shape of the watering can in the dancer on the right."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436139"
      }
    ]
  },
  {
    "id": "eugene-delacroix",
    "name": [
      "Эжен Делакруа",
      "Eugène Delacroix"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "met-336615",
        "relation": [
          "В Метрополитен-музее хранится оттиск второго из семи состояний литографии Делакруа.",
          "The Met holds an impression of the second of seven states of Delacroix’s lithograph."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/336615"
      },
      {
        "workId": "paris-gdut1822",
        "relation": [
          "Делакруа показывает Фауста при свете свечи в кабинете.",
          "Delacroix shows Faust by candlelight in his study."
        ],
        "kind": "artist",
        "url": "https://www.petitpalais.paris.fr/explorer/collections/panorama-des-collections/xixe-siecle/faust-dans-son-cabinet"
      },
      {
        "workId": "met-337108",
        "relation": [
          "Делакруа изобразил момент, когда Гамлет показывает матери портрет покойного отца.",
          "Delacroix depicts Hamlet showing his mother a portrait of his late father."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/337108"
      },
      {
        "workId": "met-436178",
        "relation": [
          "Делакруа выбрал момент, когда Гамлет замечает за занавесом чью-то фигуру.",
          "Delacroix chose the moment when Hamlet notices a figure behind the curtains."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436178"
      },
      {
        "workId": "met-438814",
        "relation": [
          "Сюжет «Похищения Ревекки» Делакруа взял из «Айвенго» Вальтера Скотта.",
          "Delacroix took the subject of The Abduction of Rebecca from Walter Scott’s Ivanhoe."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/438814"
      }
    ]
  },
  {
    "id": "marcelle-lender",
    "name": [
      "Марсель Лендер",
      "Marcelle Lender"
    ],
    "role": [
      "Актриса",
      "Actress"
    ],
    "links": [
      {
        "workId": "met-333854",
        "relation": [
          "На листе Тулуз-Лотрека Лендер выступает вместе с Эвой Лавальер в ревю театра «Варьете».",
          "Toulouse-Lautrec shows Lender performing with Eva Lavallière in a revue at the Variétés."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333854"
      },
      {
        "workId": "met-333899",
        "relation": [
          "На погрудном портрете 1895 года Тулуз-Лотрек изображает Лендер одну.",
          "In this 1895 bust portrait Toulouse-Lautrec shows Lender alone."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/333899"
      }
    ]
  },
  {
    "id": "henri-de-toulouse-lautrec",
    "name": [
      "Анри де Тулуз-Лотрек",
      "Henri de Toulouse-Lautrec"
    ],
    "role": [
      "Художник и график",
      "Artist and printmaker"
    ],
    "links": [
      {
        "workId": "met-333854",
        "relation": [
          "Для сцены из ревю Тулуз-Лотрек выбрал оливково-зелёную краску.",
          "Toulouse-Lautrec used olive green ink for this scene from a revue."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333854"
      },
      {
        "workId": "met-333899",
        "relation": [
          "Портрет Лендер в Метрополитен-музее — один из двух известных оттисков первого состояния литографии Тулуз-Лотрека.",
          "The Met’s portrait of Lender is one of two known impressions from the first state of Toulouse-Lautrec’s lithograph."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333899"
      },
      {
        "workId": "met-333990",
        "relation": [
          "На афише «Мулен Руж» 1891 года Тулуз-Лотрек изобразил танцовщицу Ла Гулю.",
          "Toulouse-Lautrec featured the dancer La Goulue on his 1891 Moulin Rouge poster."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/333990"
      },
      {
        "workId": "met-334065",
        "relation": [
          "Тулуз-Лотрек изобразил Ла Гулю вместе с сестрой.",
          "Toulouse-Lautrec depicted La Goulue alongside her sister."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/334065"
      },
      {
        "workId": "met-330120",
        "relation": [
          "На обложке песенника Тулуз-Лотрек представил поэта Жана Гудезки в образе медведя.",
          "On the songbook cover Toulouse-Lautrec portrayed the poet Jean Goudezki as a bear."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/330120"
      },
      {
        "workId": "met-437835",
        "relation": [
          "Тулуз-Лотрек изобразил английского художника Уильяма Тома Уорренера в «Мулен Руж» в 1892 году.",
          "Toulouse-Lautrec portrayed the English painter William Tom Warrener at the Moulin Rouge in 1892."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/437835"
      }
    ]
  },
  {
    "id": "vladimir-stasov",
    "name": [
      "Владимир Стасов",
      "Vladimir Stasov"
    ],
    "role": [
      "Художественный и музыкальный критик",
      "Art and music critic"
    ],
    "links": [
      {
        "workId": "ru-repin-stasov",
        "relation": [
          "Репин написал отдельный портрет Стасова в 1883 году.",
          "Repin painted this individual portrait of Stasov in 1883."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_v._v._stasova._1883._zh-4043/index.php"
      },
      {
        "workId": "ru-repin-october",
        "relation": [
          "Русский музей узнаёт Стасова в толпе на картине Репина «17 октября 1905 года».",
          "The Russian Museum identifies Stasov in the crowd in Repin’s 17 October 1905."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i.e._17_oktyabrya_1905_goda._1907._zh-6666/index.php"
      },
      {
        "workId": "ru-kramskoy-unknown",
        "relation": [
          "Стасов сравнивал «Неизвестную» Крамского со светскими портретами.",
          "Stasov compared Kramskoy’s Unknown Woman to society portraits."
        ],
        "kind": "critic",
        "url": "https://my.tretyakov.ru/app/masterpiece/8396"
      },
      {
        "workId": "ru-vasnetsov-bogatyrs",
        "relation": [
          "Стасов увидел в богатырях Васнецова воплощение силы русского народа.",
          "Stasov saw Vasnetsov’s heroes as an embodiment of the strength of the Russian people."
        ],
        "kind": "critic",
        "url": "https://my.tretyakov.ru/app/masterpiece/8392"
      }
    ]
  },
  {
    "id": "vasily-rozanov",
    "name": [
      "Василий Розанов",
      "Vasily Rozanov"
    ],
    "role": [
      "Писатель и критик",
      "Writer and critic"
    ],
    "links": [
      {
        "workId": "ru-bakst-rozanov",
        "relation": [
          "В 1901 году Лев Бакст написал портрет Розанова пастелью.",
          "Léon Bakst portrayed Rozanov in pastel in 1901."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/21362"
      },
      {
        "workId": "ru-repin-october",
        "relation": [
          "Розанов сравнил сцену на картине Репина с карнавалом.",
          "Rozanov likened the scene in Repin’s painting to a carnival."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i.e._17_oktyabrya_1905_goda._1907._zh-6666/index.php"
      }
    ]
  },
  {
    "id": "ilya-repin",
    "name": [
      "Илья Репин",
      "Ilya Repin"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-repin-self-1878",
        "relation": [
          "В этом портрете 1878 года Репин изобразил самого себя.",
          "In this 1878 portrait Repin depicted himself."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._avtoportret._1878._zh-4063/index.php"
      },
      {
        "workId": "ru-repin-picnic",
        "relation": [
          "Во Франции Репин изобразил себя, жену и дочь. Обеих звали Верой.",
          "In France Repin depicted himself with his wife and daughter, both named Vera."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._piknik._1875._zh-4073/index.php"
      },
      {
        "workId": "ru-repin-vera",
        "relation": [
          "Репин написал портрет жены в последний год своего пребывания в Париже.",
          "Repin painted his wife during the final year of his stay in Paris."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_veri_repinoy._1876._zh-4086/index.php"
      },
      {
        "workId": "ru-repin-stasov",
        "relation": [
          "Репин написал портрет критика Владимира Стасова, с которым его связывала многолетняя дружба.",
          "Repin painted his longtime friend, the critic Vladimir Stasov."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_v._v._stasova._1883._zh-4043/index.php"
      },
      {
        "workId": "ru-repin-gorky",
        "relation": [
          "До отъезда Максима Горького Репин успел провести только два сеанса.",
          "Repin had only two sittings with Maxim Gorky before the writer left."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_m._gorkogo._1899._zh-8471/index.php"
      },
      {
        "workId": "ru-repin-kuindzhi",
        "relation": [
          "В 1877 году Репин написал портрет пейзажиста Архипа Куинджи.",
          "In 1877 Repin painted the landscape artist Arkhip Kuindzhi."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie__portret_hudozhnika_arhipa_ivanovicha_kuindzhi_18421910_1877_zh_4076/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-dream",
        "relation": [
          "Репин резко отозвался о «Сне». Он увидел в нём подражание Матиссу и Гогену.",
          "Repin sharply criticised Dream, seeing in it an imitation of Matisse and Gauguin."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._son._1910._zhb-1242/index.php"
      },
      {
        "workId": "ru-repin-tolstoy-barefoot",
        "relation": [
          "Репин написал «Льва Толстого босого» в 1901 году. В том же году портрет поступил от художника.",
          "Repin painted Leo Tolstoy Barefoot in 1901. The portrait came from the artist that same year."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._lev_tolstoy_bosoy._1901._zh-4010/index.php"
      },
      {
        "workId": "ru-repin-nordman-1905",
        "relation": [
          "Репин написал этот портрет Нордман-Северовой в 1905 году. Высота холста 96,5 см.",
          "Repin painted this portrait of Nordman-Severova in 1905. The canvas is 96.5 cm high."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_natalii_nordman-severovoy._1905._zh-4078/index.php"
      },
      {
        "workId": "ru-repin-nordman-1911",
        "relation": [
          "В 1911 году Репин снова написал Нордман-Северову. Высота этого холста 76 см.",
          "Repin painted Nordman-Severova again in 1911. This canvas is 76 cm high."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_natalii_nordman-severovoy._1911._zh-5540/index.php"
      },
      {
        "workId": "ru-repin-vasily",
        "relation": [
          "Илья написал портрет брата Василия. Каталог относит его к концу 1860-х — началу 1870-х годов.",
          "Ilya painted his brother Vasily. The catalogue dates the portrait to the late 1860s or early 1870s."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-2497/index.php"
      },
      {
        "workId": "ru-repin-jairus",
        "relation": [
          "Репин написал эту дипломную картину в 1871 году. Академия художеств присудила ему большую золотую медаль.",
          "Repin painted this graduation work in 1871. The Academy of Arts awarded him a large gold medal."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4050/index.php"
      },
      {
        "workId": "ru-repin-shevtsova",
        "relation": [
          "В 1869 году Репин изобразил будущую жену сидящей в кресле.",
          "In 1869 Repin painted his future wife seated in an armchair."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4047/index.php"
      },
      {
        "workId": "ru-repin-borodin",
        "relation": [
          "Репин писал Бородина после смерти композитора. Ему помогли фотографии и натурщик с похожей фигурой.",
          "Repin painted Borodin after the composer’s death, using photographs and a model of similar build."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_kompozitora_i_uchenogo-himika_a._p._borodina._1888._zh-4011/index.php"
      },
      {
        "workId": "ru-repin-heads-of-men",
        "relation": [
          "В этюдах к «Парижскому кафе» Репин искал необычные ракурсы мужских голов.",
          "In his studies for A Parisian Café, Repin explored unusual angles from which to portray men’s heads."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4057/index.php"
      },
      {
        "workId": "ru-repin-volost-office",
        "relation": [
          "В 1877 году Репин написал сцену в волостном правлении. Через местного писаря сельские жители общались с властями.",
          "Repin painted the scene in a rural district office in 1877. The local clerk was the villagers’ point of contact with the authorities."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4060/index.php"
      },
      {
        "workId": "ru-repin-council",
        "relation": [
          "Репин работал над центральной частью картины. Борису Кустодиеву он поручил левую часть, Ивану Куликову — правую.",
          "Repin painted the centre of the composition. He assigned the left side to Boris Kustodiev and the right to Ivan Kulikov."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie_torzhestvennoe_zasedanie_gossoveta_1903_zh_4088/index.php"
      }
    ]
  },
  {
    "id": "kuzma-petrov-vodkin",
    "name": [
      "Кузьма Петров-Водкин",
      "Kuzma Petrov-Vodkin"
    ],
    "role": [
      "Художник и писатель",
      "Painter and writer"
    ],
    "links": [
      {
        "workId": "ru-petrov-vodkin-akhmatova",
        "relation": [
          "К портрету Анны Ахматовой 1922 года музей приводит строки самой поэтессы.",
          "The museum pairs Petrov-Vodkin’s 1922 portrait of Anna Akhmatova with lines from her poetry."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov_vodkin_ks_portret_aaahmatovoy_1922_zh_2407/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-self-1918",
        "relation": [
          "В автопортрете Петрова-Водкина музей отмечает скульптурную лепку головы.",
          "The museum draws attention to the sculptural modelling of the head in Petrov-Vodkin’s self-portrait."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov_vodkin_ks_avtoportret_1918_zh_2400/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-inkwell",
        "relation": [
          "В комментарии к натюрморту с чернильницей музей вспоминает, как Петров-Водкин писал автобиографические повести.",
          "The museum’s note on the inkwell still life recalls Petrov-Vodkin’s time writing autobiographical fiction."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/petrov-vodkin/items/petrov-vodkin_k.s._natyurmort__s_chernilnicey._1934._zhb-1270/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-line-of-fire",
        "relation": [
          "Русский музей сопоставляет сцену боя у Петрова-Водкина с эпизодами «Войны и мира».",
          "The Russian Museum compares Petrov-Vodkin’s battle scene to passages in War and Peace."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/18_19/petrov_vodkin_ks_na_linii_ognya_1916_zhb1894/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-dream",
        "relation": [
          "«Сон» Петрова-Водкина вызвал споры в печати после показа на выставке Союза русских художников.",
          "Petrov-Vodkin’s Dream provoked a debate in the press after it appeared at the Union of Russian Artists exhibition."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._son._1910._zhb-1242/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-morning-bathers",
        "relation": [
          "В «Утре» Петров-Водкин выбрал вертикальный холст и вытянутые пропорции фигур.",
          "For Morning, Petrov-Vodkin chose a vertical canvas and elongated figures."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._utro._1917._zhb-1261/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-noon",
        "relation": [
          "Петров-Водкин написал «Полдень» в 1917 году после смерти отца.",
          "Petrov-Vodkin painted Noon in 1917 in response to his father’s death."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov_vodkin_ks_polden_1917_zhb_1263/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-prism",
        "relation": [
          "Петров-Водкин создал рисунок «Стеклянная призма и лица» в 1920 году. Размер листа 38,4 × 31,4 см.",
          "Petrov-Vodkin drew Glass Prism and Faces in 1920. The sheet measures 38.4 × 31.4 cm."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/9120"
      },
      {
        "workId": "ru-petrov-vodkin-cafe",
        "relation": [
          "В «Кафе» Петров-Водкин работал маслом и графитным карандашом по холсту. Музей оставляет датировку открытой — 1907 (8?).",
          "Petrov-Vodkin used oil and graphite pencil on canvas for Café. The museum retains the uncertain date 1907 (8?)."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._kafe._1907._zhb-1243/index.php"
      }
    ]
  },
  {
    "id": "vasily-perov",
    "name": [
      "Василий Перов",
      "Vasily Perov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-perov-ostrovsky",
        "relation": [
          "В 1871 году Павел Третьяков купил портрет драматурга Островского у самого Перова.",
          "In 1871 Pavel Tretyakov bought the portrait of the playwright Ostrovsky directly from Perov."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8406"
      },
      {
        "workId": "ru-perov-dahl",
        "relation": [
          "Перов написал портрет Владимира Даля в 1872 году, в последний год жизни писателя.",
          "Perov portrayed Vladimir Dahl in 1872, the last year of the writer’s life."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8444"
      },
      {
        "workId": "ru-perov-turgenev",
        "relation": [
          "В 1872 году Перов написал портрет Ивана Тургенева, автора «Рудина».",
          "In 1872 Perov painted Ivan Turgenev, the author of Rudin."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/perov_v._g._portret_i._s.turgeneva._1872._zh-4090/index.php"
      }
    ]
  },
  {
    "id": "mikhail-vrubel",
    "name": [
      "Михаил Врубель",
      "Mikhail Vrubel"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "ru-vrubel-hamlet",
        "relation": [
          "В 1884 году Врубель изобразил Гамлета и Офелию.",
          "Vrubel depicted Hamlet and Ophelia in 1884."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._gamlet_i_ofeliya._1884._zh-1839/index.php"
      },
      {
        "workId": "ru-vrubel-princess-mary",
        "relation": [
          "Врубель изобразил княжну Мери и Грушницкого у источника в иллюстрации к «Герою нашего времени».",
          "Vrubel drew on the Princess Mary chapter of Lermontov’s A Hero of Our Time."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10599"
      },
      {
        "workId": "ru-vrubel-prophet",
        "relation": [
          "Врубель иллюстрировал «Пророка» для издания к столетию Пушкина.",
          "Vrubel illustrated The Prophet for a volume marking the centenary of Pushkin’s birth."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10593"
      },
      {
        "workId": "ru-vrubel-faust-flight",
        "relation": [
          "Врубель создал панно с полётом Фауста для особняка Алексея Морозова.",
          "Vrubel made this panel of Faust in flight for Alexei Morozov’s mansion."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10832"
      },
      {
        "workId": "ru-vrubel-lilac",
        "relation": [
          "Врубель запечатлел свою жену, оперную певицу Надежду Забелу-Врубель, в минуту отдыха.",
          "Vrubel caught his wife, the opera singer Nadezhda Zabela-Vrubel, in a moment of rest."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._dama_v_lilovom_portret_n._i._zabeli-vrubel._19041905._zh-1833/index.php"
      },
      {
        "workId": "ru-vrubel-seraph",
        "relation": [
          "Над головой шестикрылого серафима Врубель написал огненный венец.",
          "Vrubel painted a crown of fire above his six-winged seraph’s head."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m.a._shestikriliy_serafim._1904._zh-1838/index.php"
      },
      {
        "workId": "ru-vrubel-swan-princess",
        "relation": [
          "Работая над сценографией «Сказки о царе Салтане», Врубель написал и «Царевну-Лебедь».",
          "Vrubel painted The Swan Princess while designing the sets for The Tale of Tsar Saltan."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8395"
      }
    ]
  },
  {
    "id": "arkhip-kuindzhi",
    "name": [
      "Архип Куинджи",
      "Arkhip Kuindzhi"
    ],
    "role": [
      "Художник и педагог",
      "Painter and teacher"
    ],
    "links": [
      {
        "workId": "ru-repin-kuindzhi",
        "relation": [
          "Куинджи изображён на портрете кисти Ильи Репина 1877 года.",
          "Kuindzhi is the subject of Ilya Repin’s 1877 portrait."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie__portret_hudozhnika_arhipa_ivanovicha_kuindzhi_18421910_1877_zh_4076/index.php"
      },
      {
        "workId": "ru-kuindzhi-ai-petri",
        "relation": [
          "Куинджи написал Ай-Петри маслом на бумаге, наклеенной на холст.",
          "Kuindzhi painted Ai-Petri in oil on paper mounted on canvas."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kuindzhi_a.i._ay-petri._krim._1890-e._zh-1532/index.php"
      },
      {
        "workId": "ru-kuindzhi-birch-grove",
        "relation": [
          "Павел Третьяков купил «Берёзовую рощу» у Куинджи в 1879 году.",
          "Pavel Tretyakov bought Birch Grove from Kuindzhi in 1879."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8418"
      },
      {
        "workId": "ru-roerich-ominous",
        "relation": [
          "После разговора с учителем Архипом Куинджи Рерих убрал город с дальнего плана.",
          "After speaking with his teacher Arkhip Kuindzhi, Roerich removed the town from the background."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-1958/index.php"
      }
    ]
  },
  {
    "id": "vera-repina",
    "name": [
      "Вера Алексеевна Репина",
      "Vera Alekseyevna Repina"
    ],
    "role": [
      "Жена Ильи Репина",
      "Ilya Repin’s wife"
    ],
    "links": [
      {
        "workId": "ru-repin-picnic",
        "relation": [
          "В семейной сцене изображены две Веры — жена художника Вера Алексеевна и их дочь.",
          "Two Veras appear in the family scene, the artist’s wife Vera Alekseyevna and their daughter."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._piknik._1875._zh-4073/index.php"
      },
      {
        "workId": "ru-repin-vera",
        "relation": [
          "На портрете 1876 года изображена жена художника, урождённая Шевцова.",
          "The sitter in this 1876 portrait is the artist’s wife, née Shevtsova."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_veri_repinoy._1876._zh-4086/index.php"
      },
      {
        "workId": "ru-repin-shevtsova",
        "relation": [
          "Вера Алексеевна изображена под девичьей фамилией Шевцова. В 1872 году она вышла замуж за Илью Репина.",
          "The sitter appears under her maiden name, Vera Alekseyevna Shevtsova. She married Ilya Repin in 1872."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4047/index.php"
      }
    ]
  },
  {
    "id": "natalia-nordman",
    "name": [
      "Наталия Нордман",
      "Natalia Nordman"
    ],
    "role": [
      "Писательница",
      "Writer"
    ],
    "links": [
      {
        "workId": "ru-repin-nordman-1905",
        "relation": [
          "Репин изобразил Нордман на открытой террасе под зонтиком.",
          "Repin depicted Nordman seated under a parasol on an open terrace."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_natalii_nordman-severovoy._1905._zh-4078/index.php"
      },
      {
        "workId": "ru-repin-nordman-1911",
        "relation": [
          "Героиня портрета Репина публиковалась под псевдонимом Северова.",
          "The sitter in Repin’s portrait wrote under the pen name Severova."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_natalii_nordman-severovoy._1911._zh-5540/index.php"
      }
    ]
  },
  {
    "id": "konstantin-somov",
    "name": [
      "Константин Сомов",
      "Konstantin Somov"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "ru-somov-blok",
        "relation": [
          "Сомов создал портрет Александра Блока для журнала «Золотое руно».",
          "Somov made this portrait of Alexander Blok for the journal Golden Fleece."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10449"
      },
      {
        "workId": "ru-somov-harlequin-death",
        "relation": [
          "В сцене с Арлекином и Смертью Сомов сочетал акварель и гуашь.",
          "Somov combined watercolour and gouache in this scene with Harlequin and Death."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/9015"
      },
      {
        "workId": "ru-somov-rachmaninoff",
        "relation": [
          "В 1925 году Сомов написал маслом портрет композитора Сергея Рахманинова.",
          "In 1925 Somov painted the composer Sergei Rachmaninoff in oils."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_k._a._portret_kompozitora_s._v._rahmaninova._1925._zh-8043/index.php"
      },
      {
        "workId": "ru-kustodiev-somov",
        "relation": [
          "В 1914 году Борис Кустодиев изобразил Сомова пастелью на картоне.",
          "In 1914 Boris Kustodiev portrayed Somov in pastel on cardboard."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_k._a._somova._1914._zh-1862/index.php"
      },
      {
        "workId": "ru-somov-in-the-woods",
        "relation": [
          "В картине Сомова «В лесу» музей отмечает, как переплетаются театр и повседневность.",
          "In Somov’s In the Woods the museum draws attention to the interplay between theatre and everyday life."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_ka_v_lesu_1914_zh_5516/index.php"
      },
      {
        "workId": "ru-kandinsky-crinolines-canvas",
        "relation": [
          "Галерея сравнивает усадебную сцену на холсте Кандинского 1909 года с работами Сомова.",
          "The gallery compares the estate scene on Kandinsky’s 1909 canvas to Somov’s work."
        ],
        "kind": "interpretation",
        "url": "https://my.tretyakov.ru/app/masterpiece/10872"
      }
    ]
  },
  {
    "id": "nicholas-roerich",
    "name": [
      "Николай Рерих",
      "Nicholas Roerich"
    ],
    "role": [
      "Художник и сценограф",
      "Painter and stage designer"
    ],
    "links": [
      {
        "workId": "ru-roerich-kiss",
        "relation": [
          "У эскиза Рериха Ж-1979 в заголовке этикетки указано первое действие «Весны священной».",
          "The exhibition label for Roerich’s design Ж-1979 specifies Act I of The Rite of Spring in its heading."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1979/index.php"
      },
      {
        "workId": "ru-roerich-kiss-1982",
        "relation": [
          "Ещё один эскиз Рериха для парижской постановки 1913 года носит то же название. Найдите на этикетке номер Ж-1982.",
          "Another Roerich design for the 1913 Paris production bears the same title. Look for Ж-1982 on its label."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1982/index.php"
      },
      {
        "workId": "ru-kustodiev-roerich",
        "relation": [
          "Кустодиев изобразил Рериха в этюде для группового портрета художников «Мира искусства».",
          "Kustodiev depicted Roerich in a study for a group portrait of the World of Art artists."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_n._k._reriha._1913._zh-1861/index.php"
      },
      {
        "workId": "ru-roerich-polovtsian",
        "relation": [
          "В 1909 году Рерих создал эскиз «Половецкого стана» для танцевальной сцены из «Князя Игоря».",
          "Roerich designed the Polovtsian Camp setting in 1909 for a dance scene from Prince Igor."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poloveckiy_stan._1909._zh-1983/index.php"
      },
      {
        "workId": "ru-roerich-peer-gynt",
        "relation": [
          "Для первого действия «Пер Гюнта» Ибсена Рерих нарисовал мельницу в горах.",
          "Roerich drew a mill in the mountains for Act I of Ibsen’s Peer Gynt."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1965/index.php"
      },
      {
        "workId": "ru-roerich-beatrice",
        "relation": [
          "«В монастыре» — эскиз декорации Рериха 1914 года к опере «Сестра Беатриса».",
          "Roerich made this set design for the opera Sister Beatrice in 1914. It shows a convent."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1981/index.php"
      },
      {
        "workId": "ru-roerich-mstislav-rededya",
        "relation": [
          "В картине 1943 года Рерих обратился к поединку Мстислава и Редеди. Музей связывает сюжет с «Повестью временных лет».",
          "In 1943 Roerich painted the duel between Mstislav and Rededya. The museum traces the subject to the Primary Chronicle."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-7088/index.php"
      },
      {
        "workId": "ru-roerich-foreign-guests",
        "relation": [
          "Рерих написал «Иноземных гостей» маслом на холсте в 1901 году.",
          "Roerich painted Overseas Guests in oil on canvas in 1901."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._inozemnie_gosti._1901._zh-1964/index.php"
      },
      {
        "workId": "ru-roerich-dnieper",
        "relation": [
          "В 1905 году Рерих написал «Славян на Днепре» темперой на картоне.",
          "In 1905 Roerich painted Slavs on the Dnieper in tempera on cardboard."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n.k._slavyane_na_dnepre._1905._zh-1975/index.php"
      },
      {
        "workId": "yar-roerich-yarilo",
        "kind": "designer",
        "url": "https://yarartmuseum.ru/about/collections/illustration/#:~:text=%D0%AF%D1%80%D0%B8%D0%BB%D0%B8%D0%BD%D0%B0%20%D0%B4%D0%BE%D0%BB%D0%B8%D0%BD%D0%B0.%20%D0%AD%D1%81%D0%BA%D0%B8%D0%B7%20%D0%B4%D0%B5%D0%BA%D0%BE%D1%80%D0%B0%D1%86%D0%B8%D0%B8%20%D0%BA%20%D0%BE%D0%BF%D0%B5%D1%80%D0%B5%20%D0%9D.%D0%90.%20%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%BE%D0%B3%D0%BE%2D%D0%9A%D0%BE%D1%80%D1%81%D0%B0%D0%BA%D0%BE%D0%B2%D0%B0%20%C2%AB%D0%A1%D0%BD%D0%B5%D0%B3%D1%83%D1%80%D0%BE%D1%87%D0%BA%D0%B0%C2%BB.",
        "relation": [
          "Рерих изобразил Ярилину долину в эскизе декорации 1908 года. В Ярославском художественном музее лист записан под номером Р-5389.",
          "Roerich depicted Yarilo’s Valley in his 1908 set design. The Yaroslavl Art Museum lists the sheet as Р-5389."
        ]
      }
    ]
  },
  {
    "id": "igor-stravinsky",
    "name": [
      "Игорь Стравинский",
      "Igor Stravinsky"
    ],
    "role": [
      "Композитор",
      "Composer"
    ],
    "links": [
      {
        "workId": "ru-roerich-kiss",
        "relation": [
          "Стравинский написал музыку «Весны священной». Этикетка Ж-1979 связывает декорацию Рериха с первым действием балета.",
          "Stravinsky composed The Rite of Spring. Label Ж-1979 connects Roerich’s set design with Act I of the ballet."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1979/index.php"
      },
      {
        "workId": "ru-roerich-kiss-1982",
        "relation": [
          "У эскиза Ж-1982 музей приводит воспоминания Стравинского о том, как он представил себе обряд и круг старцев.",
          "Alongside design Ж-1982, the museum quotes Stravinsky recalling how he pictured a ritual and a circle of elders."
        ],
        "kind": "composer",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1982/index.php"
      },
      {
        "workId": "ru-goncharova-magus",
        "relation": [
          "Стравинскому адресовано письмо Дягилева о «Литургии». Позднее для балета задумали сопровождение из одних шагов танцовщиков. Постановка не состоялась.",
          "Diaghilev addressed his letter about Liturgy to Stravinsky. A later plan called for the dancers’ footsteps alone to accompany the ballet. It was never staged."
        ],
        "kind": "production-context",
        "url": "https://my.tretyakov.ru/app/masterpiece/9007"
      }
    ]
  },
  {
    "id": "boris-kustodiev",
    "name": [
      "Борис Кустодиев",
      "Boris Kustodiev"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-kustodiev-roerich",
        "relation": [
          "В 1913 году Кустодиев написал Рериха пастелью на картоне. Это этюд для группового портрета «Мира искусства».",
          "Kustodiev drew Roerich in pastel on cardboard in 1913 as a study for the World of Art group portrait."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_n._k._reriha._1913._zh-1861/index.php"
      },
      {
        "workId": "ru-kustodiev-bilibin",
        "relation": [
          "Кустодиев изобразил Ивана Билибина в 1914 году для группового портрета «Мира искусства».",
          "In 1914 Kustodiev portrayed Ivan Bilibin for the World of Art group portrait."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_i._ya._bilibina._1914._zh-5667/index.php"
      },
      {
        "workId": "ru-kustodiev-masquerade-children",
        "relation": [
          "Кустодиев изобразил Ирину и Кирилла в костюмах, которые их мать сшила для домашнего маскарада.",
          "Kustodiev portrayed his children Irina and Kirill in fancy dress for a party at home. Their mother made the costumes."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._deti_v_maskaradnih_kostyumah._1909._zh-1890/index.php"
      },
      {
        "workId": "ru-kustodiev-chaliapin",
        "relation": [
          "В Русском музее хранится уменьшенное повторение портрета Шаляпина. Кустодиев написал его в 1922 году.",
          "The Russian Museum holds the smaller version of the Chaliapin portrait that Kustodiev painted in 1922."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1869/index.php"
      },
      {
        "workId": "ru-kustodiev-somov",
        "relation": [
          "Для портрета Сомова Кустодиев выбрал пастель. В 1926 году он восстановил повреждённое изображение.",
          "Kustodiev chose pastel for his portrait of Somov. In 1926 he reworked the damaged image."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_k._a._somova._1914._zh-1862/index.php"
      },
      {
        "workId": "ru-kustodiev-milioti",
        "relation": [
          "В 1916 году Кустодиев написал маслом портрет Николая Милиоти. Музей относит его к этюдам для портрета «Мира искусства».",
          "Kustodiev painted Nikolai Milioti in oils in 1916. The museum lists it among the studies for the World of Art group portrait."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/kart_voen_zhizni/items/zh-1882/index.php"
      },
      {
        "workId": "ru-kustodiev-stepan-razin",
        "relation": [
          "Кустодиев написал Степана Разина в 1918 году. В музейном комментарии об атамане звучит отсылка к песне «Из-за острова на стрежень».",
          "Kustodiev painted Stepan Razin in 1918. The museum’s account of the Cossack leader mentions the song From Behind the Island."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-6170/index.php"
      },
      {
        "workId": "ru-kustodiev-booths",
        "relation": [
          "В «Балаганах» Кустодиева скоморохи бьют в барабаны. Посмотрите, где среди праздничной толпы начинается представление.",
          "In Kustodiev’s Fairground Booths, travelling entertainers beat drums. Where in the festive crowd does the show begin?"
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_bm_balagani_1917_zh4357/index.php"
      },
      {
        "workId": "ru-kustodiev-katerina",
        "relation": [
          "Кустодиев придумал костюм Катерины для «Грозы» Островского. Эту постановку не осуществили.",
          "Kustodiev designed Katerina’s costume for a production of Ostrovsky’s The Storm that never reached the stage."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/9037"
      },
      {
        "workId": "ru-kustodiev-grabar",
        "relation": [
          "В 1916 году Кустодиев изобразил Игоря Грабаря пастелью на картоне. Лист вытянут по вертикали.",
          "In 1916 Kustodiev portrayed Igor Grabar in pastel on cardboard. He used an upright format."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_i._e._grabarya._1916._zh-4359/index.php"
      },
      {
        "workId": "ru-kustodiev-dobuzhinsky",
        "relation": [
          "Кустодиев написал портрет Добужинского в 1913 году. Это горизонтальная пастель на картоне, 60 × 72 см.",
          "Kustodiev made this portrait of Dobuzhinsky in 1913. It is a horizontal pastel on cardboard, 60 × 72 cm."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_m._v._dobuzhinskogo._1913._zh-1863/index.php"
      },
      {
        "workId": "ru-repin-council",
        "relation": [
          "На картине Репина Кустодиев работал как помощник. Ему поручили левую часть композиции, а правую — Ивану Куликову.",
          "Kustodiev assisted Repin on the painting. He was responsible for the left side of the composition, while Ivan Kulikov took the right."
        ],
        "kind": "studio-assistant",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie_torzhestvennoe_zasedanie_gossoveta_1903_zh_4088/index.php"
      }
    ]
  },
  {
    "id": "ivan-bilibin",
    "name": [
      "Иван Билибин",
      "Ivan Bilibin"
    ],
    "role": [
      "График и художник театра",
      "Illustrator and stage designer"
    ],
    "links": [
      {
        "workId": "ru-kustodiev-bilibin",
        "relation": [
          "Художник театра Иван Билибин изображён на пастели Кустодиева 1914 года.",
          "Stage designer Ivan Bilibin is the sitter in Kustodiev’s 1914 pastel."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_i._ya._bilibina._1914._zh-5667/index.php"
      },
      {
        "workId": "ru-bilibin-ship",
        "relation": [
          "«Корабль» написал сам Билибин. Музей называет эту работу 1926 года эскизом и указывает масло на холсте.",
          "Bilibin himself painted The Ship. The museum records it as a 1926 study in oil on canvas."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/bilibin_iya_korabl_eskiz_1926_zh_9056/index.php"
      }
    ]
  },
  {
    "id": "vaslav-nijinsky",
    "name": [
      "Вацлав Нижинский",
      "Vaslav Nijinsky"
    ],
    "role": [
      "Танцовщик и хореограф",
      "Dancer and choreographer"
    ],
    "links": [
      {
        "workId": "ru-roerich-kiss",
        "relation": [
          "В подписи к видео рядом с эскизом Ж-1979 хореография «Весны священной» указана за Нижинским, костюмы и декорации за Рерихом.",
          "The video credit beside design Ж-1979 names Nijinsky as choreographer of The Rite of Spring and Roerich as costume and set designer."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/vtours/roerich/items/zh-1979/index.php"
      },
      {
        "workId": "met-335000",
        "relation": [
          "В эскизе Бакста Нижинский назван предполагаемым исполнителем роли Искендера в балете «Пери».",
          "The Met identifies Bakst’s design as a costume intended for Nijinsky in the role of Iksender in La Péri."
        ],
        "kind": "production-context",
        "url": "https://www.metmuseum.org/art/collection/search/335000"
      }
    ]
  },
  {
    "id": "sergei-diaghilev",
    "name": [
      "Сергей Дягилев",
      "Serge Diaghilev"
    ],
    "role": [
      "Импресарио",
      "Impresario"
    ],
    "links": [
      {
        "workId": "ru-roerich-kiss",
        "relation": [
          "Эскиз первого действия «Весны священной» музей связывает с балетным сезоном Дягилева в Париже в 1913 году.",
          "The museum connects this Act I design for The Rite of Spring with Diaghilev’s 1913 Paris ballet season."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poceluy_zemle._1912._zh-1979/index.php"
      },
      {
        "workId": "ru-roerich-polovtsian",
        "relation": [
          "В 1909 году Дягилев включил фрагменты «Князя Игоря» в парижскую программу. Целиком он поставил оперу в Лондоне в 1914 году.",
          "Diaghilev presented excerpts from Prince Igor in Paris in 1909. He staged the complete opera in London in 1914."
        ],
        "kind": "production-context",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._poloveckiy_stan._1909._zh-1983/index.php"
      },
      {
        "workId": "met-698632",
        "relation": [
          "«Шехеразада» впервые прошла в Париже в 1910 году в труппе Дягилева. Сам эскиз костюма Бакста музей датирует 1912 годом.",
          "Diaghilev’s company first presented Schéhérazade in Paris in 1910. The Met dates Bakst’s costume design to 1912."
        ],
        "kind": "production-context",
        "url": "https://www.metmuseum.org/art/collection/search/698632"
      },
      {
        "workId": "ru-goncharova-magus",
        "relation": [
          "25 ноября 1914 года Дягилев описал замысел «Литургии» в письме Стравинскому. Для оформления он пригласил Гончарову. Балет остался проектом.",
          "On 25 November 1914 Diaghilev described his idea for Liturgy in a letter to Stravinsky. He invited Goncharova to design the ballet, which never reached the stage."
        ],
        "kind": "production-context",
        "url": "https://my.tretyakov.ru/app/masterpiece/9007"
      }
    ]
  },
  {
    "id": "mikhail-fokine",
    "name": [
      "Михаил Фокин",
      "Michel Fokine"
    ],
    "role": [
      "Хореограф",
      "Choreographer"
    ],
    "links": [
      {
        "workId": "met-334999",
        "relation": [
          "Бакст придумал костюм юного разбойника для балета Фокина «Дафнис и Хлоя». Премьера прошла в парижском театре Шатле.",
          "Bakst designed the brigand boy’s costume for Fokine’s ballet Daphnis and Chloé, first performed at the Théâtre du Châtelet in Paris."
        ],
        "kind": "production-context",
        "url": "https://www.metmuseum.org/art/collection/search/334999"
      },
      {
        "workId": "met-698631",
        "relation": [
          "Ещё один персонаж балета Фокина «Дафнис и Хлоя» в рисунках Бакста — женщина из деревни.",
          "A woman from the village is another character from Fokine’s Daphnis and Chloé in Bakst’s drawings."
        ],
        "kind": "production-context",
        "url": "https://www.metmuseum.org/art/collection/search/698631"
      }
    ]
  },
  {
    "id": "ida-rubinstein",
    "name": [
      "Ида Рубинштейн",
      "Ida Rubinstein"
    ],
    "role": [
      "Танцовщица и актриса",
      "Dancer and actor"
    ],
    "links": [
      {
        "workId": "met-489364",
        "relation": [
          "Бакст изобразил Иду Рубинштейн в 1917 году. В рисунке соединены акварель, гуашь и графит.",
          "Bakst portrayed Ida Rubinstein in 1917 using watercolour, gouache and graphite."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/489364"
      },
      {
        "workId": "met-698634",
        "relation": [
          "В надписи под рисунком Бакста сказано, что этой кушеткой Рубинштейн пользовалась на репетициях «Клеопатры».",
          "The inscription below Bakst’s drawing says that Rubinstein used this daybed during rehearsals for Cleopatra."
        ],
        "kind": "production-context",
        "url": "https://www.metmuseum.org/art/collection/search/698634"
      }
    ]
  },
  {
    "id": "nikolai-sapunov",
    "name": [
      "Николай Сапунов",
      "Nikolai Sapunov"
    ],
    "role": [
      "Художник и сценограф",
      "Painter and stage designer"
    ],
    "links": [
      {
        "workId": "ru-sapunov-milioti",
        "relation": [
          "В 1908 году Сапунов написал портрет Николая Милиоти темперой на холсте.",
          "Sapunov portrayed Nikolai Milioti in tempera on canvas in 1908."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_n._n._portret_hudozhnika_n._d._milioti._1908._zh-2178/index.php"
      },
      {
        "workId": "ru-sapunov-carousel",
        "relation": [
          "На выставке о реставрации музей показал «Карусель» Сапунова. В этикетке реставраторы указывают темперу и клеевую краску.",
          "The museum exhibited Sapunov’s Carousel in a show about conservation. The label lists tempera and distemper."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/sohranyaya_istoriyu/items/zh_2177/index.php"
      },
      {
        "workId": "ru-sapunov-flowers-porcelain",
        "relation": [
          "Как Сапунов удерживает на столе эту хрупкую композицию? Музей отмечает, что у натюрморта будто исчезает точка опоры.",
          "How does Sapunov balance this fragile arrangement on the table? The museum suggests the still life seems to have lost its support."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_nn_cveti_i_farfor_1912_zh_2181/index.php"
      }
    ]
  },
  {
    "id": "nikolai-milioti",
    "name": [
      "Николай Милиоти",
      "Nikolai Milioti"
    ],
    "role": [
      "Живописец",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-sapunov-milioti",
        "relation": [
          "На портрете Сапунова 1908 года изображён другой портретист, Николай Милиоти.",
          "Sapunov’s 1908 portrait depicts a fellow portrait painter, Nikolai Milioti."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/sapunov_n._n._portret_hudozhnika_n._d._milioti._1908._zh-2178/index.php"
      },
      {
        "workId": "ru-kustodiev-milioti",
        "relation": [
          "Кустодиев написал Милиоти для группового портрета «Мира искусства». Милиоти входил в комитет этого объединения.",
          "Kustodiev portrayed Milioti for a World of Art group portrait. Milioti served on the association’s committee."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_n._d._milioti._1916._zh-1882/index.php"
      }
    ]
  },
  {
    "id": "mstislav-dobuzhinsky",
    "name": [
      "Мстислав Добужинский",
      "Mstislav Dobuzhinsky"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "ru-dobuzhinsky-self-portrait",
        "relation": [
          "Добужинский написал себя в 1901 году. Тридцать лет спустя портрет поступил в музей из его архива.",
          "Dobuzhinsky painted himself in 1901. Thirty years later the portrait came to the museum from his archive."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/dobuzhinskiy_m._v._avtoportret._1901._zh-1730/index.php"
      },
      {
        "workId": "ru-dobuzhinsky-petersburg",
        "relation": [
          "В «Петербурге» Добужинский смотрит на двор-колодец сверху. Это один из его редких пейзажей маслом.",
          "In Petersburg Dobuzhinsky looks down into an enclosed courtyard. It is one of his few landscapes in oils."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/dobuzhinskiy_m._v._peterburg._1914._zh-2139/index.php"
      },
      {
        "workId": "yar-dobuzhinsky-babenchikov",
        "relation": [
          "Здесь Добужинский сам рисует портрет. В 1918 году он изобразил М. В. Бабенчикова графитным карандашом.",
          "Here Dobuzhinsky is the portrait artist. In 1918 he drew M. V. Babenchikov in graphite pencil."
        ],
        "kind": "artist",
        "url": "https://yarartmuseum.ru/about/collections/illustration/#:~:text=%D0%9F%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%20%D0%9C.%D0%92.%20%D0%91%D0%B0%D0%B1%D0%B5%D0%BD%D1%87%D0%B8%D0%BA%D0%BE%D0%B2%D0%B0."
      },
      {
        "workId": "ru-kustodiev-dobuzhinsky",
        "relation": [
          "График и театральный художник Добужинский здесь изображён на портрете. Автор пастели — Борис Кустодиев.",
          "Graphic artist and stage designer Mstislav Dobuzhinsky is the subject of the portrait. Boris Kustodiev made the pastel."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_m._v._dobuzhinskogo._1913._zh-1863/index.php"
      }
    ]
  },
  {
    "id": "zinaida-serebryakova",
    "name": [
      "Зинаида Серебрякова",
      "Zinaida Serebryakova"
    ],
    "role": [
      "Художница",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-serebryakova-snowflakes",
        "relation": [
          "Серебрякова изобразила «Снежинок» из «Щелкунчика» в уборной. Попасть за кулисы ей помог дядя, Александр Бенуа.",
          "Serebryakova painted the Snowflakes from The Nutcracker in their dressing room. Her uncle Alexandre Benois helped her gain access backstage."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serebryakova_z._e._baletnaya_ubornaya._snezhinki_balet_p.i.chaykovskogo_schelkunchik._1923._zh-8427/index.php"
      },
      {
        "workId": "ru-serebryakova-house-of-cards",
        "relation": [
          "В «Карточном домике» Серебрякова собрала вместе четверых детей. В каталоге их называют по-домашнему — Женя, Шура, Тата и Катя.",
          "Serebryakova brought her four children together in House of Cards. The catalogue calls them Zhenya, Shura, Tata and Katya, as they were known at home."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serebryakova_z.e._kartochniy_domik._1919/index.php"
      }
    ]
  },
  {
    "id": "nadezhda-zabela-vrubel",
    "name": [
      "Надежда Забела-Врубель",
      "Nadezhda Zabela-Vrubel"
    ],
    "role": [
      "Оперная певица",
      "Opera singer"
    ],
    "links": [
      {
        "workId": "ru-vrubel-lilac",
        "relation": [
          "В «Даме в лиловом» Врубель написал свою жену, певицу Надежду Забелу-Врубель.",
          "In Lady in Lilac, Vrubel portrayed his wife, the singer Nadezhda Zabela-Vrubel."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._dama_v_lilovom_portret_n._i._zabeli-vrubel._19041905._zh-1833/index.php"
      },
      {
        "workId": "ru-vrubel-swan-princess",
        "relation": [
          "Забела-Врубель исполнила партию Царевны-Лебеди в опере Римского-Корсакова. Врубель работал над картиной во время оформления спектакля.",
          "Zabela-Vrubel sang the Swan Princess in Rimsky-Korsakov’s opera. Vrubel painted the picture while designing the production."
        ],
        "kind": "production-context",
        "url": "https://my.tretyakov.ru/app/masterpiece/8395"
      }
    ]
  },
  {
    "id": "kazimir-malevich",
    "name": [
      "Казимир Малевич",
      "Kazimir Malevich"
    ],
    "role": [
      "Художник",
      "Artist"
    ],
    "links": [
      {
        "workId": "ru-malevich-self-portrait-paper",
        "relation": [
          "Для автопортрета 1910–1911 годов Малевич соединил на бумаге гуашь, акварель и тушь.",
          "Malevich combined gouache, watercolour and ink on paper for this 1910–11 self-portrait."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/drawings/malevich_k.s._avtoportret._19101911._rs-56720/index.php"
      },
      {
        "workId": "ru-malevich-artist-1933",
        "relation": [
          "Спустя два десятилетия Малевич представил себя в костюме итальянского дожа.",
          "Two decades later Malevich showed himself in the costume of an Italian doge."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zhb_1516/index.php"
      },
      {
        "workId": "ru-filonov-german-war",
        "relation": [
          "Русский музей отмечает близость «Германской войны» Филонова к кубофутуристическим работам Малевича.",
          "The Russian Museum compares Filonov’s German War to Malevich’s Cubo-Futurist works."
        ],
        "kind": "interpretation",
        "url": "https://rusmuseumvrm.ru/data/vtours/mechty/items/filonov_pn_germanskaya_voyna_1915_zhb_987/index.php"
      }
    ]
  },
  {
    "id": "wassily-kandinsky",
    "name": [
      "Василий Кандинский",
      "Wassily Kandinsky"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-kandinsky-summer-1633",
        "relation": [
          "На пейзаже Кандинского Жб-1633 высота холста составляет ровно 34 см.",
          "Kandinsky’s landscape Жб-1633 is exactly 34 cm high."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_murnau_letniy_peyzazh_1909_zhb_1633/index.php"
      },
      {
        "workId": "ru-kandinsky-summer-1634",
        "relation": [
          "В «Летнем пейзаже» Жб-1634 музей видит эскиз к «Домам на горе». Высота этого холста 33,5 см.",
          "The museum identifies Summer Landscape Жб-1634 as a study for Houses on the Hill. This canvas is 33.5 cm high."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_murnau_letniy_peyzazh_1909_zhb_1634/index.php"
      },
      {
        "workId": "ru-kandinsky-crinolines-canvas",
        "relation": [
          "В 1909 году Кандинский написал «Дам в кринолинах» маслом на холсте. Его ширина 129,5 см.",
          "In 1909 Kandinsky painted Ladies in Crinolines in oil on canvas. This version is 129.5 cm wide."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10872"
      },
      {
        "workId": "ru-kandinsky-crinolines-glass",
        "relation": [
          "Третьяковская галерея датирует этих «Дам в кринолинах» примерно 1918 годом. Кандинский выполнил рисунок на стекле.",
          "The Tretyakov Gallery dates Kandinsky’s drawing Ladies in Crinolines on glass to around 1918."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8978"
      },
      {
        "workId": "ru-kandinsky-smolensky",
        "relation": [
          "В пейзаже «Зимний день» Кандинский изобразил Смоленский бульвар. Галерея датирует работу примерно 1916 годом.",
          "Kandinsky depicted Smolensky Boulevard in Winter Day. The gallery dates the work to around 1916."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/11025"
      }
    ]
  },
  {
    "id": "pavel-filonov",
    "name": [
      "Павел Филонов",
      "Pavel Filonov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-filonov-glebova",
        "relation": [
          "Филонов изобразил свою младшую сестру Евдокию, певицу и педагога по вокалу. В 1977 году она подарила портрет музею.",
          "Filonov portrayed his younger sister Evdokia, a singer and voice teacher. In 1977 she gave the portrait to the museum."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_portret_pevici_e_n_glebovoy_1915_zh_9539/index.php"
      },
      {
        "workId": "ru-filonov-german-war",
        "relation": [
          "В первом зале выставки «Мечты о мировом расцвете» показывали «Германскую войну» Филонова 1915 года.",
          "Filonov’s The German War of 1915 appeared in the first room of Dreams of Universal Flowering."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/mechty/items/filonov_pn_germanskaya_voyna_1915_zhb_987/index.php"
      },
      {
        "workId": "ru-filonov-formula-period",
        "relation": [
          "Заглавие «Формулы» Филонова охватывает период с 1904 года по июль 1922-го. Работу над холстом музей датирует 1920–1922 годами.",
          "Filonov’s title spans 1904 to July 1922. The museum dates his work on the canvas to 1920–22."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/vtours/mechty/items/filonov_p.n._formula_perioda_1904_po_iyul_1922._19201922._zh-9571/index.php"
      },
      {
        "workId": "ru-filonov-feast",
        "relation": [
          "Филонов написал «Пир королей» в 1912–1913 годах. В музейной карточке зафиксирован дар его сестры в 1977 году.",
          "Filonov painted The Feast of Kings in 1912–13. The museum records his sister’s gift of the canvas in 1977."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_pir_koroley_1912_1913_zh_9575/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-prism",
        "relation": [
          "Третьяковская галерея предлагает сопоставить «Стеклянную призму и лица» Петрова-Водкина с аналитическим методом Филонова.",
          "The Tretyakov Gallery invites a comparison between Petrov-Vodkin’s Glass Prism and Faces and Filonov’s analytical method."
        ],
        "kind": "interpretation",
        "url": "https://my.tretyakov.ru/app/masterpiece/9120"
      }
    ]
  },
  {
    "id": "valentin-serov",
    "name": [
      "Валентин Серов",
      "Valentin Serov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-serov-yusupova",
        "relation": [
          "В 1902 году Серов написал княгиню Зинаиду Юсупову. В музейной справке рядом с ней упомянуты портреты её мужа и сына.",
          "Serov portrayed Princess Zinaida Yusupova in 1902. The museum also lists portraits of her husband and son."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/serov_va_portret_knyagini_zn_yusupovoy_1902_zh_4307/index.php"
      },
      {
        "workId": "ru-serov-yusupov-father",
        "relation": [
          "На конном портрете 1903 года Серов изобразил князя Феликса Юсупова, родившегося в 1856 году.",
          "The rider in Serov’s 1903 portrait is Prince Felix Yusupov, born in 1856."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4303/index.php"
      },
      {
        "workId": "ru-serov-sumarokov-son",
        "relation": [
          "На другом холсте 1903 года изображён сын князя, тоже Феликс. На руках он держит французского бульдога.",
          "Another 1903 canvas shows the prince’s son, also named Felix. He holds a French bulldog."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4304/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-akhmatova",
        "relation": [
          "В комментарии к портрету Ахматовой Русский музей передаёт слова Петрова-Водкина. Сам художник связывал приём укрупнения головы с влиянием Серова.",
          "In its commentary on the portrait of Akhmatova, the Russian Museum reports that Petrov-Vodkin himself credited Serov with the idea of enlarging the head."
        ],
        "kind": "interpretation",
        "url": "https://rusmuseumvrm.ru/data/vtours/petrov-vodkin/items/petrov_vodkin_ks_portret_aaahmatovoy_1922_zh_2407/index.php"
      }
    ]
  },
  {
    "id": "evdokia-glebova",
    "name": [
      "Евдокия Глебова",
      "Evdokia Glebova"
    ],
    "role": [
      "Певица и педагог по вокалу",
      "Singer and voice teacher"
    ],
    "links": [
      {
        "workId": "ru-filonov-glebova",
        "relation": [
          "Филонов написал свою младшую сестру Евдокию в 1915 году. В 1977 году певица подарила свой портрет Русскому музею.",
          "Filonov painted his younger sister Evdokia in 1915. The singer gave her portrait to the Russian Museum in 1977."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_portret_pevici_e_n_glebovoy_1915_zh_9539/index.php"
      },
      {
        "workId": "ru-filonov-feast",
        "relation": [
          "В 1977 году Евдокия Глебова подарила музею «Пир королей». Имя дарительницы указано в строке о поступлении картины.",
          "In 1977 Evdokia Glebova gave The Feast of Kings to the museum. The accession line names her as the donor."
        ],
        "kind": "donor",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_pn_pir_koroley_1912_1913_zh_9575/index.php"
      },
      {
        "workId": "ru-filonov-formula-period",
        "relation": [
          "Полотно о периоде с 1904-го по июль 1922 года поступило в 1978 году. Музей указывает, что это дар Евдокии Глебовой, сестры художника.",
          "The painting covering the period from 1904 to July 1922 entered the collection in 1978 as a gift from the artist’s sister, Evdokia Glebova."
        ],
        "kind": "donor",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p.n._formula_perioda_1904_po_iyul_1922._19201922._zh-9571/index.php"
      },
      {
        "workId": "ru-filonov-mosaic",
        "relation": [
          "Глебова передала музею «Человека на мозаичном фоне» в 1978 году. Обратите внимание на номер её дара, Ж-9598.",
          "Glebova donated Man against a Mosaic Background in 1978. Look for the inventory number of her gift, Ж-9598."
        ],
        "kind": "donor",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-9598/index.php"
      },
      {
        "workId": "ru-filonov-farmer",
        "relation": [
          "Сестра художника подарила «Колхозника» Русскому музею в 1978 году, спустя 47 лет после создания картины.",
          "Filonov’s sister donated Collective Farmer to the Russian Museum in 1978, 47 years after he painted it."
        ],
        "kind": "donor",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p._n._kolhoznik._1931._zh-9585/index.php"
      },
      {
        "workId": "ru-filonov-shock-workers",
        "relation": [
          "«Ударников» музей датирует 1934–1935 годами. Отдельная дата в каталоге отмечает дар Глебовой в 1978 году.",
          "The museum dates Shock Workers to 1934–35. A separate date records Glebova’s gift in 1978."
        ],
        "kind": "donor",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/filonov_p.n._udarniki_mastera_analiticheskogo_iskusstva._19341935._zh-9610/index.php"
      }
    ]
  },
  {
    "id": "mikhail-larionov",
    "name": [
      "Михаил Ларионов",
      "Mikhail Larionov"
    ],
    "role": [
      "Художник и сценограф",
      "Artist and stage designer"
    ],
    "links": [
      {
        "workId": "ru-larionov-matchmaker",
        "relation": [
          "Ларионов нарисовал костюм Свахи для балета Прокофьева «Шут». Эскиз датирован 1915 годом.",
          "Larionov designed the Matchmaker’s costume for Prokofiev’s ballet Chout. The sketch dates to 1915."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/8949"
      },
      {
        "workId": "ru-larionov-soldier",
        "relation": [
          "Ларионов создал эскиз костюма Солдата в 1915 году. Парижская премьера «Шута» прошла в 1921-м.",
          "Larionov designed the Soldier’s costume in 1915. Chout premiered in Paris in 1921."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/8952"
      },
      {
        "workId": "ru-larionov-twelve",
        "relation": [
          "В 1920 году Ларионов изобразил Ваньку и Катьку из поэмы Блока «Двенадцать» кистью и тушью.",
          "In 1920 Larionov used brush and ink to depict Vanka and Katka from Blok’s poem The Twelve."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8950"
      }
    ]
  },
  {
    "id": "a-k-larionova-tomilina",
    "name": [
      "А. К. Ларионова-Томилина",
      "A. K. Larionova-Tomilina"
    ],
    "role": [
      "Дарительница",
      "Donor"
    ],
    "links": [
      {
        "workId": "ru-larionov-matchmaker",
        "relation": [
          "Третьяковская галерея указывает, что эскиз костюма Свахи поступил в 1989 году в дар от А. К. Ларионовой-Томилиной.",
          "The Tretyakov Gallery records the Matchmaker costume design as a 1989 gift from A. K. Larionova-Tomilina."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/8949"
      },
      {
        "workId": "ru-larionov-soldier",
        "relation": [
          "В записи об эскизе костюма Солдата рядом с именем дарительницы А. К. Ларионовой-Томилиной стоит 1989 год.",
          "The Tretyakov Gallery lists A. K. Larionova-Tomilina as the donor of the Soldier costume design and dates the gift to 1989."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/8952"
      },
      {
        "workId": "ru-larionov-twelve",
        "relation": [
          "В описи Третьяковской галереи иллюстрация «Ванька с Катькой» значится как дар А. К. Ларионовой-Томилиной 1989 года.",
          "The Tretyakov Gallery catalogues the illustration Vanka and Katka as a 1989 gift from A. K. Larionova-Tomilina."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/8950"
      },
      {
        "workId": "ru-goncharova-magus",
        "relation": [
          "Эскиз костюма Волхва поступил в Третьяковскую галерею в 1989 году в дар от А. К. Ларионовой-Томилиной.",
          "The Tretyakov Gallery received the Magus costume design as a gift from A. K. Larionova-Tomilina in 1989."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/9007"
      }
    ]
  },
  {
    "id": "viktor-vasnetsov",
    "name": [
      "Виктор Васнецов",
      "Viktor Vasnetsov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-vasnetsov-snow-maiden",
        "relation": [
          "Васнецов написал «Снегурочку» по мотивам домашнего спектакля Абрамцевского кружка по пьесе Островского.",
          "Vasnetsov based The Snow Maiden on the Abramtsevo circle’s private staging of Ostrovsky’s play."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10898"
      },
      {
        "workId": "ru-vasnetsov-bogatyrs",
        "relation": [
          "Третьяковская галерея датирует «Богатырей» Васнецова 1881–1898 годами. Ширина холста 446 см.",
          "The Tretyakov Gallery dates Vasnetsov’s Bogatyrs to 1881–1898. The canvas is 446 cm wide."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8392"
      },
      {
        "workId": "ru-vasnetsov-alyonushka",
        "relation": [
          "Васнецов написал «Алёнушку» в 1881 году. Совет галереи купил картину в 1900-м.",
          "Vasnetsov painted Alyonushka in 1881. The gallery council bought it in 1900."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8402"
      }
    ]
  },
  {
    "id": "ivan-kramskoy",
    "name": [
      "Иван Крамской",
      "Ivan Kramskoy"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-kramskoy-tolstoy",
        "relation": [
          "Крамской написал Льва Толстого в 1873 году. Третьяков купил этот портрет у художника год спустя.",
          "Kramskoy painted Leo Tolstoy in 1873. Tretyakov bought this portrait from the artist a year later."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8459"
      },
      {
        "workId": "ru-kramskoy-unknown",
        "relation": [
          "Крамской написал «Неизвестную» в 1883 году. В галерею картина поступила в 1925-м.",
          "Kramskoy painted An Unknown Woman in 1883. The work entered the gallery in 1925."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8396"
      },
      {
        "workId": "ru-kramskoy-tretyakov",
        "relation": [
          "В 1876 году Крамской написал Павла Третьякова. В том же году коллекционер купил свой портрет.",
          "Kramskoy painted Pavel Tretyakov in 1876. The collector bought his portrait that year."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8440"
      }
    ]
  },
  {
    "id": "konstantin-korovin",
    "name": [
      "Константин Коровин",
      "Konstantin Korovin"
    ],
    "role": [
      "Художник и сценограф",
      "Painter and stage designer"
    ],
    "links": [
      {
        "workId": "ru-korovin-chaliapin-tretyakov",
        "relation": [
          "Для портрета Шаляпина 1905 года Коровин выбрал вертикальный холст размером 65 × 46,1 см.",
          "Korovin chose a vertical canvas measuring 65 × 46.1 cm for his 1905 portrait of Chaliapin."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/10809"
      },
      {
        "workId": "ru-korovin-chaliapin",
        "relation": [
          "В 1911 году Коровин написал Шаляпина на горизонтальном холсте размером 65 × 81 см.",
          "In 1911 Korovin painted Chaliapin on a horizontal canvas measuring 65 × 81 cm."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._portret_artista_f._i._shalyapina._1911._zh-4332/index.php"
      },
      {
        "workId": "ru-korovin-berendeys",
        "relation": [
          "Коровин придумал декорацию «Посад Берендеев» для оперы Римского-Корсакова «Снегурочка» в Большом театре.",
          "Korovin designed the Berendeys’ settlement for Rimsky-Korsakov’s opera The Snow Maiden at the Bolshoi Theatre."
        ],
        "kind": "designer",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/korovin_k._a._posad_berendeev._1914._zh-2009/index.php"
      },
      {
        "workId": "ru-korovin-paris-night",
        "relation": [
          "В 1908 году Коровин написал ночной Париж. В названии картины указан Итальянский бульвар.",
          "Korovin painted Paris at night in 1908. The title identifies the Boulevard des Italiens."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8439"
      }
    ]
  },
  {
    "id": "el-lissitzky",
    "name": [
      "Эль Лисицкий",
      "El Lissitzky"
    ],
    "role": [
      "Художник и дизайнер",
      "Artist and designer"
    ],
    "links": [
      {
        "workId": "ru-lissitzky-stage-plan",
        "relation": [
          "Лисицкий начертил на кальке план сценической конструкции для задуманного в театре Мейерхольда спектакля «Хочу ребенка».",
          "Lissitzky drew this plan on tracing paper for a proposed production of I Want a Child at Meyerhold’s theatre."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/9067"
      },
      {
        "workId": "ru-lissitzky-tairov",
        "relation": [
          "Лисицкий создал эскиз обложки немецкого издания книги Таирова 1923 года. В печатной версии изменились цвет и пропорции центрального креста.",
          "Lissitzky designed the cover for the 1923 German edition of Tairov’s book. The printed cover differs from this study in the colour and proportions of the central cross."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/9038"
      },
      {
        "workId": "ru-lissitzky-nikitsky-gate",
        "relation": [
          "На рисунке 1925 года Лисицкий изобразил задуманный им небоскрёб у Никитских ворот со стороны Никитского бульвара.",
          "In this 1925 drawing Lissitzky pictured his proposed skyscraper at Nikitsky Gate as seen from Nikitsky Boulevard."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/11161"
      }
    ]
  },
  {
    "id": "george-costakis",
    "name": [
      "Г. Д. Костаки",
      "George Costakis"
    ],
    "role": [
      "Даритель",
      "Donor"
    ],
    "links": [
      {
        "workId": "ru-kandinsky-crinolines-glass",
        "relation": [
          "В 1977 году Костаки подарил галерее «Дам в кринолинах» Кандинского на стекле.",
          "Costakis gave the gallery Kandinsky’s Ladies in Crinolines on glass in 1977."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/8978"
      },
      {
        "workId": "ru-kandinsky-smolensky",
        "relation": [
          "Пейзаж Кандинского «Зимний день. Смоленский бульвар» поступил в дар от Костаки в 1977 году.",
          "Kandinsky’s Winter Day. Smolensky Boulevard entered the gallery as a gift from Costakis in 1977."
        ],
        "kind": "donor",
        "url": "https://my.tretyakov.ru/app/masterpiece/11025"
      }
    ]
  },
  {
    "id": "viktor-borisov-musatov",
    "name": [
      "Виктор Борисов-Мусатов",
      "Viktor Borisov-Musatov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-kandinsky-crinolines-canvas",
        "relation": [
          "В сцене у старинной усадьбы на картине Кандинского 1909 года галерея видит сходство с работами Борисова-Мусатова.",
          "The gallery sees a parallel with Borisov-Musatov’s work in Kandinsky’s 1909 scene at a country estate."
        ],
        "kind": "interpretation",
        "url": "https://my.tretyakov.ru/app/masterpiece/10872"
      },
      {
        "workId": "ru-borisov-musatov-ghosts",
        "relation": [
          "Для «Призраков» Борисов-Мусатов выбрал пастель и темперу на холсте.",
          "Borisov-Musatov used pastel and tempera on canvas for Ghosts."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8431"
      },
      {
        "workId": "ru-borisov-musatov-emerald",
        "relation": [
          "В «Изумрудном ожерелье» Борисов-Мусатов соединил масляные краски и темперу.",
          "Borisov-Musatov combined oil and tempera in The Emerald Necklace."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8488"
      }
    ]
  },
  {
    "id": "joseph-duveen",
    "name": [
      "Джозеф Дювин",
      "Joseph Duveen"
    ],
    "role": [
      "Арт-дилер и даритель",
      "Art dealer and donor"
    ],
    "links": [
      {
        "workId": "met-335000",
        "relation": [
          "В 1922 году Дювин подарил Метрополитен-музею эскиз Бакста к костюму Нижинского в роли Искендера.",
          "In 1922 Duveen gave The Met Bakst’s costume study for Nijinsky as Iksender."
        ],
        "kind": "donor",
        "url": "https://www.metmuseum.org/art/collection/search/335000"
      },
      {
        "workId": "met-335002",
        "relation": [
          "Эскиз Бакста к балету «Дафнис и Хлоя» поступил в Метрополитен-музей в дар от Дювина в 1922 году.",
          "Bakst’s set design for Daphnis and Chloé entered The Met as a gift from Duveen in 1922."
        ],
        "kind": "donor",
        "url": "https://www.metmuseum.org/art/collection/search/335002"
      },
      {
        "workId": "paris-ppp746",
        "relation": [
          "В 1923 году Дювин подарил парижскому Малому дворцу пастель Моризо «В парке».",
          "In 1923 Duveen gave Morisot’s pastel In the Park to the Petit Palais in Paris."
        ],
        "kind": "donor",
        "url": "https://www.petitpalais.paris.fr/explorer/collections/panorama-des-collections/xixe-siecle/dans-le-parc"
      },
      {
        "workId": "paris-ppp693",
        "relation": [
          "Пейзаж Сислея «Опушка леса Фонтенбло» поступил в Малый дворец в дар от Дювина в 1921 году.",
          "Sisley’s Edge of the Forest of Fontainebleau entered the Petit Palais as a gift from Duveen in 1921."
        ],
        "kind": "donor",
        "url": "https://www.petitpalais.paris.fr/explorer/collections/panorama-des-collections/xixe-siecle/lisiere-de-la-foret-de-fontainebleau"
      }
    ]
  },
  {
    "id": "berthe-morisot",
    "name": [
      "Берта Моризо",
      "Berthe Morisot"
    ],
    "role": [
      "Художница",
      "Painter"
    ],
    "links": [
      {
        "workId": "paris-ppp746",
        "relation": [
          "Около 1874 года Моризо создала пастель «В парке». Лист бумаги наклеен на картон.",
          "Morisot made the pastel In the Park around 1874. Its paper support is mounted on cardboard."
        ],
        "kind": "artist",
        "url": "https://www.petitpalais.paris.fr/explorer/collections/panorama-des-collections/xixe-siecle/dans-le-parc"
      },
      {
        "workId": "met-437160",
        "relation": [
          "Моризо написала молодую женщину на диване в своей парижской квартире.",
          "Morisot painted the young woman seated on a sofa in her Paris apartment."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/437160"
      }
    ]
  },
  {
    "id": "mary-cassatt",
    "name": [
      "Мэри Кассат",
      "Mary Cassatt"
    ],
    "role": [
      "Художница",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-436126",
        "relation": [
          "В пастели Дега «У модистки» моделью для фигуры покупательницы стала художница Мэри Кассат.",
          "Mary Cassatt modelled for the figure of the customer in Degas’s pastel At the Milliner’s."
        ],
        "kind": "depicted",
        "url": "https://www.metmuseum.org/art/collection/search/436126"
      },
      {
        "workId": "met-436149",
        "relation": [
          "Кассат сравнила портрет мадам Гобийяр кисти Дега с живописью Вермеера.",
          "Cassatt compared Degas’s portrait of Madame Gobillard to a Vermeer."
        ],
        "kind": "critic",
        "url": "https://www.metmuseum.org/art/collection/search/436149"
      },
      {
        "workId": "met-436142",
        "relation": [
          "Кассат считала этот веер самым красивым из всех, что расписал Дега. В 1919 году она продала его Луизине Хавемайер.",
          "Cassatt considered this the most beautiful fan Degas had painted. She sold it to Louisine Havemeyer in 1919."
        ],
        "kind": "critic",
        "url": "https://www.metmuseum.org/art/collection/search/436142"
      },
      {
        "workId": "met-436947",
        "relation": [
          "Кассат назвала картину Мане «В лодке» последним словом в живописи и посоветовала Хавемайерам её купить.",
          "Cassatt called Manet’s Boating “the last word in painting” and recommended it to the Havemeyers."
        ],
        "kind": "critic",
        "url": "https://www.metmuseum.org/art/collection/search/436947"
      }
    ]
  },
  {
    "id": "adelaide-milton-de-groot",
    "name": [
      "Аделаида Милтон де Гроот",
      "Adelaide Milton de Groot"
    ],
    "role": [
      "Коллекционер",
      "Collector"
    ],
    "links": [
      {
        "workId": "met-437835",
        "relation": [
          "«Англичанин в „Мулен Руж“» Тулуз-Лотрека поступил в Метрополитен-музей по завещанию Аделаиды Милтон де Гроот в 1967 году.",
          "Toulouse-Lautrec’s The Englishman at the Moulin Rouge entered The Met through Adelaide Milton de Groot’s bequest in 1967."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/437835"
      },
      {
        "workId": "met-436178",
        "relation": [
          "«Гамлет и его мать» Делакруа поступил в Метрополитен-музей по завещанию Аделаиды Милтон де Гроот в 1967 году.",
          "Delacroix’s Hamlet and His Mother entered The Met through Adelaide Milton de Groot’s bequest in 1967."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436178"
      },
      {
        "workId": "met-436532",
        "relation": [
          "«Автопортрет в соломенной шляпе» Ван Гога поступил в Метрополитен-музей по завещанию Аделаиды Милтон де Гроот в 1967 году.",
          "Van Gogh’s Self-Portrait with a Straw Hat entered The Met through Adelaide Milton de Groot’s bequest in 1967."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436532"
      }
    ]
  },
  {
    "id": "vincent-van-gogh",
    "name": [
      "Винсент ван Гог",
      "Vincent van Gogh"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-436532",
        "relation": [
          "Ван Гог написал автопортрет в соломенной шляпе на обороте более раннего этюда «Чистильщик картофеля».",
          "Van Gogh painted his self-portrait in a straw hat on the reverse of an earlier study, The Potato Peeler."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436532"
      },
      {
        "workId": "met-436528",
        "relation": [
          "В мае 1890 года Ван Гог написал четыре весенних букета. Два из них с ирисами, два с розами.",
          "In May 1890 Van Gogh painted four spring bouquets, two of irises and two of roses."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436528"
      },
      {
        "workId": "met-436535",
        "relation": [
          "Ван Гог считал «Пшеничное поле с кипарисами» одним из лучших своих летних пейзажей. В сентябре он написал ещё два варианта в мастерской.",
          "Van Gogh counted Wheat Field with Cypresses among his best summer landscapes. He made two more versions in the studio that September."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436535"
      },
      {
        "workId": "ru-vangogh-arles-arena",
        "relation": [
          "Ван Гог написал «Арену в Арле» маслом на фанере. Год картины — 1888.",
          "Van Gogh painted Arena at Arles in oils on plywood in 1888."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/arena_in_arles.php"
      },
      {
        "workId": "ru-vangogh-seascape-saintes-maries",
        "relation": [
          "Для «Моря в Сент-Мари» Ван Гога в каталоге указан даже месяц создания, июнь 1888 года.",
          "The catalogue dates Van Gogh’s Seascape at Saintes-Maries to a specific month, June 1888."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78769"
      },
      {
        "workId": "ru-vangogh-prison-courtyard",
        "relation": [
          "ГМИИ относит «Прогулку заключенных» Ван Гога к февралю 1890 года.",
          "The Pushkin Museum dates Van Gogh’s The Prison Courtyard to February 1890."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78772"
      },
      {
        "workId": "ru-vangogh-etten-garden",
        "relation": [
          "Ван Гог написал «Воспоминание о саде в Эттене» на холсте. «Арена в Арле» того же года написана на фанере.",
          "Van Gogh painted Memory of the Garden at Etten on canvas. Arena at Arles, painted the same year, is on plywood."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/reminiscence_of_the_garden_at_etten.php"
      },
      {
        "workId": "ru-vangogh-cottages",
        "relation": [
          "У «Хижин» Ван Гога в карточке стоит 1890 год. Сверьте инвентарный номер 9117.",
          "The record dates Van Gogh’s Cottages to 1890. Look for inventory number 9117."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/hut.php"
      }
    ]
  },
  {
    "id": "louisine-havemeyer",
    "name": [
      "Луизина Хавемайер",
      "Louisine Havemeyer"
    ],
    "role": [
      "Коллекционер",
      "Collector"
    ],
    "links": [
      {
        "workId": "met-436573",
        "relation": [
          "В 1929 году Метрополитен-музей получил портрет кардинала кисти Эль Греко по завещанию Луизины Хавемайер.",
          "In 1929 The Met received El Greco’s portrait of the cardinal through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436573"
      },
      {
        "workId": "met-436575",
        "relation": [
          "В 1929 году Метрополитен-музей получил «Вид Толедо» Эль Греко по завещанию Луизины Хавемайер.",
          "In 1929 The Met received El Greco’s View of Toledo through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436575"
      },
      {
        "workId": "met-437127",
        "relation": [
          "В 1929 году Метрополитен-музей получил «Мост над прудом с кувшинками» Моне по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Monet’s Bridge over a Pond of Water Lilies through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/437127"
      },
      {
        "workId": "met-437430",
        "relation": [
          "В 1929 году Метрополитен-музей получил картину Ренуара «У моря» по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Renoir’s By the Seashore through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/437430"
      },
      {
        "workId": "met-436947",
        "relation": [
          "Кассат советовала Хавемайерам приобрести «В лодке» Мане. В 1929 году картина поступила в Метрополитен-музей по завещанию Луизины.",
          "Cassatt advised the Havemeyers to buy Manet’s Boating. The painting entered The Met through Louisine’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436947"
      },
      {
        "workId": "met-436142",
        "relation": [
          "В 1919 году Луизина Хавемайер купила веер Дега у Кассат. Десять лет спустя он поступил в Метрополитен-музей по завещанию Хавемайер.",
          "Louisine Havemeyer bought this fan by Degas from Cassatt in 1919. Ten years later it entered The Met through Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436142"
      },
      {
        "workId": "met-436139",
        "relation": [
          "В 1912 году на распродаже собрания Анри Руара Дюран-Рюэль купил «Танцовщиц у станка» Дега для Луизины Хавемайер. В 1929 году картина поступила в Метрополитен-музей по её завещанию.",
          "At Henri Rouart’s estate sale in 1912, Durand-Ruel bought Degas’s Dancers Practicing at the Barre for Louisine Havemeyer. The painting entered The Met through her bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436139"
      },
      {
        "workId": "met-436126",
        "relation": [
          "Пастель Дега «У модистки» поступила в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s pastel At the Milliner’s entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436126"
      },
      {
        "workId": "met-436149",
        "relation": [
          "В 1929 году Метрополитен-музей получил портрет мадам Теодор Гобийяр кисти Дега по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Degas’s portrait of Madame Théodore Gobillard through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436149"
      },
      {
        "workId": "met-435802",
        "relation": [
          "«Портрет молодого человека» Бронзино поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Bronzino’s Portrait of a Young Man entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/435802"
      },
      {
        "workId": "met-435984",
        "relation": [
          "В 1929 году Метрополитен-музей получил «Сивиллу» Камиля Коро по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Camille Corot’s Sibylle through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/435984"
      },
      {
        "workId": "met-436095",
        "relation": [
          "«Вагон третьего класса» Домье поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Daumier’s The Third-Class Carriage entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436095"
      },
      {
        "workId": "met-436121",
        "relation": [
          "В 1929 году Метрополитен-музей получил картину Дега «Женщина, сидящая у вазы с цветами» по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Degas’s A Woman Seated beside a Vase of Flowers through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436121"
      },
      {
        "workId": "met-436123",
        "relation": [
          "Балетная сцена из оперы «Роберт-Дьявол» кисти Дега поступила в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s The Ballet from “Robert le Diable” entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436123"
      },
      {
        "workId": "met-436135",
        "relation": [
          "Пастель Дега «Танцовщица с веером» (около 1880 года) поступила в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s pastel Dancer with a Fan, dated around 1880, entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436135"
      },
      {
        "workId": "met-436136",
        "relation": [
          "В 1929 году Метрополитен-музей получил по завещанию Луизины Хавемайер «Танцовщицу с веером» Дега на кальке.",
          "In 1929 The Met received Degas’s Dancer with a Fan on tracing paper through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436136"
      },
      {
        "workId": "met-436138",
        "relation": [
          "«Танцовщицы в репетиционном зале с контрабасом» Дега поступили в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s Dancers in the Rehearsal Room with a Double Bass entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436138"
      },
      {
        "workId": "met-436140",
        "relation": [
          "В 1929 году Метрополитен-музей получил по завещанию Луизины Хавемайер картину Дега «Танцовщицы в розовом и зелёном».",
          "In 1929 The Met received Degas’s Dancers, Pink and Green through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436140"
      },
      {
        "workId": "met-436141",
        "relation": [
          "Дега написал «Класс танцев» на дереве. В 1929 году картина поступила в Метрополитен-музей по завещанию Луизины Хавемайер.",
          "Degas painted The Dancing Class on wood. In 1929 it entered The Met through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436141"
      },
      {
        "workId": "met-436143",
        "relation": [
          "Шёлковый экран веера с балетной сценой Дега поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s silk fan mount with a ballet scene entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436143"
      },
      {
        "workId": "met-436145",
        "relation": [
          "В 1929 году Метрополитен-музей получил портрет Жозефа Анри Альтеса кисти Дега по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Degas’s portrait of Joseph-Henri Altès through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436145"
      },
      {
        "workId": "met-436122",
        "relation": [
          "«Коллекционер эстампов» Дега поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s The Collector of Prints entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436122"
      },
      {
        "workId": "met-436125",
        "relation": [
          "В 1929 году Метрополитен-музей получил по завещанию Луизины Хавемайер работу Дега «Женщина на диване».",
          "In 1929 The Met received Degas’s Woman on a Sofa through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436125"
      },
      {
        "workId": "met-436124",
        "relation": [
          "В 1873 году Дега написал пастелью портрет своей кузины. В 1929 году он поступил в Метрополитен-музей по завещанию Луизины Хавемайер.",
          "Degas’s 1873 pastel portrait of his cousin entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/436124"
      },
      {
        "workId": "met-333942",
        "relation": [
          "Рисунок Дега «Танцовщица, поправляющая туфельку» поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s drawing Dancer Adjusting Her Slipper entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/333942"
      },
      {
        "workId": "met-333943",
        "relation": [
          "В 1929 году Метрополитен-музей получил рисунок Дега «Сидящая танцовщица» по завещанию Луизины Хавемайер.",
          "In 1929 The Met received Degas’s drawing Seated Dancer through Louisine Havemeyer’s bequest."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/333943"
      },
      {
        "workId": "met-333944",
        "relation": [
          "Рисунок Дега «Девочка у балетного станка» поступил в Метрополитен-музей по завещанию Луизины Хавемайер в 1929 году.",
          "Degas’s drawing Little Girl Practicing at the Bar entered The Met through Louisine Havemeyer’s bequest in 1929."
        ],
        "kind": "bequest",
        "url": "https://www.metmuseum.org/art/collection/search/333944"
      }
    ]
  },
  {
    "id": "el-greco",
    "name": [
      "Эль Греко",
      "El Greco"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-436573",
        "relation": [
          "По предположению Метрополитен-музея, Эль Греко написал кардинала Фернандо Ниньо де Гевару весной 1600 года.",
          "The Met suggests El Greco painted Cardinal Fernando Niño de Guevara in the spring of 1600."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436573"
      },
      {
        "workId": "met-436575",
        "relation": [
          "В «Виде Толедо» Эль Греко изменил силуэт города. Обратите внимание на положение собора.",
          "El Greco reimagined the skyline in View of Toledo. Look for the cathedral he moved."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/436575"
      }
    ]
  },
  {
    "id": "claude-monet",
    "name": [
      "Клод Моне",
      "Claude Monet"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-437127",
        "relation": [
          "Летом 1899 года Моне завершил двенадцать видов мостика над прудом в Живерни. Этот холст входит в их число.",
          "Monet completed twelve views of the footbridge at Giverny in the summer of 1899. This is one of those canvases."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/437127"
      },
      {
        "workId": "met-437133",
        "relation": [
          "В «Саду в Сент-Адрессе» Моне изобразил родных. Сидящий мужчина в панаме — его отец.",
          "Monet enlisted his family as models for Garden at Sainte-Adresse. The seated man in a Panama hat is his father."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/437133"
      },
      {
        "workId": "ru-monet-white-water-lilies",
        "relation": [
          "Для «Белых кувшинок» 1899 года Моне выбрал почти квадратный холст 89 × 93 см.",
          "Monet used a nearly square canvas measuring 89 × 93 cm for White Water Lilies in 1899."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78229"
      },
      {
        "workId": "ru-monet-rouen-midday",
        "relation": [
          "У полуденного вида Моне в скобках названы портал и башня д’Албань.",
          "The full title of Monet’s midday view identifies the portal and the Tour d’Albane."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78228"
      },
      {
        "workId": "ru-monet-luncheon-pushkin",
        "relation": [
          "У московского «Завтрака на траве» в строке автора указан Клод Моне. Картина датирована 1866 годом.",
          "The Moscow record for Luncheon on the Grass names Claude Monet as the artist and dates the painting to 1866."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78221"
      },
      {
        "workId": "ru-monet-montgeron-pond",
        "relation": [
          "У пейзажа Моне «Берег пруда в Монжероне» высота 174 см. Пейзаж с садом на сантиметр выше.",
          "Monet’s Pond at Montgeron is 174 cm tall. The garden view is one centimetre taller."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/shore_of_the_pond_in_montgeron.php"
      },
      {
        "workId": "ru-monet-montgeron-garden",
        "relation": [
          "В 1876 году Моне написал два вида Монжерона одинаковой ширины. У сцены в саду высота 175 см.",
          "In 1876 Monet painted two Montgeron views of equal width. The garden scene measures 175 cm in height."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/corner_of_the_garden_in_montgeron.php"
      },
      {
        "workId": "ru-monet-lady-garden",
        "relation": [
          "«Даму в саду» Моне написал в 1867 году. Полотно имеет ширину 65,2 см.",
          "Monet painted Lady in the Garden in 1867 on a canvas 65.2 cm wide."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/woman_in_the_garden.php"
      },
      {
        "workId": "ru-monet-waterloo-fog",
        "relation": [
          "У Моне один вид моста Ватерлоо получил два названия. В обоих упоминается туман.",
          "The catalogue gives two titles for this view of Waterloo Bridge by Monet. Both mention fog."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/waterloo_bridge_fog_effect/index.php"
      },
      {
        "workId": "ru-pushkin-monet-belle-ile",
        "relation": [
          "Полное название морского пейзажа Моне называет и остров Бель-Иль, и скалы Порт-Котон.",
          "The full title of Monet’s seascape names both Belle-Île and the rocks of Port-Coton."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78225"
      },
      {
        "workId": "ru-pushkin-monet-lilacs",
        "relation": [
          "«Сирень на солнце» Моне датирована 1872–1873 годами. Холст имеет ширину 65 см.",
          "Monet’s Lilacs in the Sun dates to 1872–1873. The canvas is 65 cm wide."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78222"
      },
      {
        "workId": "ru-monet-poppies",
        "relation": [
          "«Поле маков» Моне датировано интервалом 1890–1891. Год поступления указан отдельно.",
          "The catalogue dates Monet’s Poppy Field to 1890–1891 and gives a separate accession year."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/poppy_field.php"
      },
      {
        "workId": "ru-monet-dieppe-cliffs",
        "relation": [
          "Моне написал вид близ Дьеппа в 1897 году. Уже в названии он задаёт высоту точки наблюдения — крутой берег.",
          "Monet painted this view near Dieppe in 1897. The title locates the viewpoint high on the cliffs."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/on_the_steep_banks_near_dieppe.php"
      }
    ]
  },
  {
    "id": "auguste-renoir",
    "name": [
      "Огюст Ренуар",
      "Auguste Renoir"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "met-437430",
        "relation": [
          "По предположению Метрополитен-музея, Ренуар писал «У моря» в мастерской, опираясь в работе над фоном на этюды с побережья Нормандии.",
          "The Met suggests Renoir painted By the Seashore in his studio, drawing on studies from the Normandy coast for the background."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/437430"
      },
      {
        "workId": "met-438815",
        "relation": [
          "В портрете семьи Шарпантье Ренуар изобразил парижскую гостиную в японском стиле.",
          "Renoir set his portrait of the Charpentier family in their Japanese-style sitting room in Paris."
        ],
        "kind": "artist",
        "url": "https://www.metmuseum.org/art/collection/search/438815"
      },
      {
        "workId": "ru-renoir-jeanne-samary-pushkin",
        "relation": [
          "Ренуар написал московский портрет Жанны Самари в 1877 году. Высота этого холста всего 56 см.",
          "Renoir painted the Moscow portrait of Jeanne Samary in 1877. The canvas measures just 56 cm in height."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78254"
      },
      {
        "workId": "ru-renoir-jeanne-samary-full",
        "relation": [
          "Эрмитажный портрет Жанны Самари в рост Ренуар написал в 1878 году. Его номер 9003.",
          "Renoir painted the Hermitage’s full-length portrait of Jeanne Samary in 1878. Its number is 9003."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/portrait_of_actress_jeanne_samari/index.php"
      },
      {
        "workId": "ru-renoir-girl-fan",
        "relation": [
          "В заголовке карточки «Девушки с веером» стоит Пьер Огюст Ренуар, в разделе о художнике — Огюст Ренуар.",
          "The heading for Girl with a Fan gives Pierre-Auguste Renoir. The artist section uses the short form Auguste Renoir."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/girl_with_a_fan.php"
      }
    ]
  },
  {
    "id": "aa-korovin",
    "name": [
      "А. А. Коровин",
      "A. A. Korovin"
    ],
    "role": [
      "Коллекционер",
      "Collector"
    ],
    "links": [
      {
        "workId": "ru-dobuzhinsky-petersburg",
        "relation": [
          "В 1920 году Русский музей получил «Петербург» Добужинского из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Dobuzhinsky’s Petersburg from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/dobuzhinskiy_m._v._peterburg._1914._zh-2139/index.php"
      },
      {
        "workId": "ru-repin-nordman-1911",
        "relation": [
          "В 1920 году Русский музей получил портрет Нордман-Северовой 1911 года кисти Репина из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Repin’s 1911 portrait of Nordman-Severova from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._portret_natalii_nordman-severovoy._1911._zh-5540/index.php"
      },
      {
        "workId": "ru-benois-comedy",
        "relation": [
          "В 1920 году Русский музей получил «Итальянскую комедию» Бенуа из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Benois’s Italian Comedy from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/benua_an_italyanskaya_komediya_1906_zh_2102/index.php"
      },
      {
        "workId": "ru-roerich-foreign-guests",
        "relation": [
          "В 1920 году Русский музей получил «Иноземных гостей» Рериха из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Roerich’s Overseas Guests from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n._k._inozemnie_gosti._1901._zh-1964/index.php"
      },
      {
        "workId": "ru-somov-in-the-woods",
        "relation": [
          "В 1920 году Русский музей получил картину Сомова «В лесу» из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Somov’s In the Woods from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_ka_v_lesu_1914_zh_5516/index.php"
      },
      {
        "workId": "ru-grigoriev-meyerhold",
        "relation": [
          "Борис Григорьев написал Мейерхольда в 1916 году. Четыре года спустя портрет поступил в Русский музей из собрания А. А. Коровина.",
          "Boris Grigoriev painted Meyerhold in 1916. Four years later the portrait came to the Russian Museum from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_5823/index.php"
      },
      {
        "workId": "ru-roerich-dnieper",
        "relation": [
          "В 1920 году «Славяне на Днепре» Рериха поступили в Русский музей из собрания А. А. Коровина.",
          "In 1920 Roerich’s Slavs on the Dnieper entered the Russian Museum from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/rerih_n.k._slavyane_na_dnepre._1905._zh-1975/index.php"
      },
      {
        "workId": "ru-somov-kiss",
        "relation": [
          "В 1920 году Русский музей получил «Осмеянный поцелуй» Сомова из собрания А. А. Коровина.",
          "In 1920 the Russian Museum received Somov’s The Mocked Kiss from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/somov_ka_osmeyanniy_poceluy_1908_zh_2112/index.php"
      },
      {
        "workId": "ru-repin-hauler-study",
        "relation": [
          "Этюд Репина «Бурлак» поступил в Русский музей в 1920 году из петроградского собрания А. А. Коровина.",
          "Repin’s study Barge Hauler came to the Russian Museum in 1920 from A. A. Korovin’s collection in Petrograd."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_i._e._burlak._1870._zh-4055/index.php"
      },
      {
        "workId": "ru-roerich-heavens",
        "relation": [
          "В 1920 году «Небесный бой» Рериха поступил в Русский музей из собрания А. А. Коровина.",
          "In 1920 Roerich’s Battle in the Heavens entered the Russian Museum from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1978/index.php"
      },
      {
        "workId": "ru-kustodiev-merchant-wife-1915",
        "relation": [
          "Кустодиев написал «Купчиху» в 1915 году. В 1920 году картина поступила в Русский музей из собрания А. А. Коровина.",
          "Kustodiev painted The Merchant’s Wife in 1915. In 1920 it entered the Russian Museum from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_1870/index.php"
      },
      {
        "workId": "ru-kandinsky-summer-1633",
        "relation": [
          "«Летний пейзаж» Кандинского размером 34 × 46 см поступил в Русский музей в 1926 году из собрания А. А. Коровина.",
          "Kandinsky’s Summer Landscape measuring 34 × 46 cm entered the Russian Museum in 1926 from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_murnau_letniy_peyzazh_1909_zhb_1633/index.php"
      },
      {
        "workId": "ru-kandinsky-summer-1634",
        "relation": [
          "«Летний пейзаж» Кандинского размером 33,5 × 46 см поступил в Русский музей в 1926 году из собрания А. А. Коровина.",
          "Kandinsky’s Summer Landscape measuring 33.5 × 46 cm entered the Russian Museum in 1926 from A. A. Korovin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kandinskiy_vv_murnau_letniy_peyzazh_1909_zhb_1634/index.php"
      },
      {
        "workId": "ru-vrubel-lilac",
        "relation": [
          "В 1920 году «Дама в лиловом» Врубеля поступила в Русский музей из петроградского собрания А. А. Коровина.",
          "In 1920 Vrubel’s Lady in Lilac entered the Russian Museum from A. A. Korovin’s collection in Petrograd."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/vtours/vrubel/items/zh-1833/index.php"
      },
      {
        "workId": "ru-repin-heads-of-men",
        "relation": [
          "«Головы мужчин» поступили в Русский музей в 1920 году из петроградского собрания А. А. Коровина.",
          "Heads of Men entered the Russian Museum in 1920 from A. A. Korovin’s collection in Petrograd."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4057/index.php"
      },
      {
        "workId": "ru-ge-st-john",
        "relation": [
          "Музей указывает, что в 1920 году из собрания А. А. Коровина поступил именно этюд Ж-4148.",
          "The museum records the study, Ж-4148, as coming from A. A. Korovin’s collection in 1920."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4148/index.php"
      },
      {
        "workId": "ru-petrov-vodkin-cafe",
        "relation": [
          "Полотно «Кафе» поступило в 1920 году из собрания А. А. Коровина в Петрограде.",
          "Café came from A. A. Korovin’s collection in Petrograd in 1920."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/petrov-vodkin_k.s._kafe._1907._zhb-1243/index.php"
      }
    ]
  },
  {
    "id": "vasily-repin",
    "name": [
      "Василий Репин",
      "Vasily Repin"
    ],
    "role": [
      "Музыкант, брат Ильи Репина",
      "Musician, brother of Ilya Repin"
    ],
    "links": [
      {
        "workId": "ru-repin-vasily",
        "relation": [
          "На портрете брат художника Василий. Он учился у Римского-Корсакова и играл в оркестре Мариинского театра.",
          "The sitter is the artist’s brother Vasily. He studied with Rimsky-Korsakov and played in the Mariinsky Theatre orchestra."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-2497/index.php"
      },
      {
        "workId": "ru-repin-jairus",
        "relation": [
          "Пока Илья работал над картиной, Василий исполнял музыку Бетховена. Музей не называет сочинение.",
          "Vasily played Beethoven while Ilya worked on the painting. The museum does not identify the piece."
        ],
        "kind": "performed-during-painting",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4050/index.php"
      }
    ]
  },
  {
    "id": "nikolai-ge",
    "name": [
      "Николай Ге",
      "Nikolai Ge"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-ge-st-john",
        "relation": [
          "Ге написал голову Иоанна Богослова как этюд к «Тайной вечере». Размер холста всего 36 × 31 см.",
          "Ge painted this head of St John as a study for The Last Supper. The canvas measures just 36 × 31 cm."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-4148/index.php"
      },
      {
        "workId": "ru-ge-last-supper",
        "relation": [
          "В записи о «Тайной вечере» Ге музей отдельно называет этюд головы Иоанна Богослова и даёт его номер Ж-4148.",
          "The entry for Ge’s Last Supper singles out the study of St John’s head and gives its inventory number, Ж-4148."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4141/index.php"
      },
      {
        "workId": "ru-ge-anna-children",
        "relation": [
          "На семейном портрете Ге изобразил жену Анну Петровну и двух сыновей, Николая и Петра.",
          "Ge portrayed his wife Anna Petrovna with their sons Nikolai and Pyotr."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh-10117/index.php"
      }
    ]
  },
  {
    "id": "alexander-ivanov",
    "name": [
      "Александр Иванов",
      "Alexander Ivanov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-ivanov-appearance-of-christ",
        "relation": [
          "Иванов работал над «Явлением Христа народу» с 1837 по 1857 год. Ширина полотна составляет семь с половиной метров.",
          "Ivanov worked on The Appearance of Christ to the People from 1837 to 1857. The canvas is seven and a half metres wide."
        ],
        "kind": "artist",
        "url": "https://my.tretyakov.ru/app/masterpiece/8710"
      },
      {
        "workId": "ru-repin-jairus",
        "relation": [
          "Русский музей видит в фигуре Христа у Иванова возможный прообраз Христа на картине Репина.",
          "The Russian Museum suggests that Ivanov’s figure of Christ may have been a model for the figure in Repin’s painting."
        ],
        "kind": "interpretation",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/zh_4050/index.php"
      },
      {
        "workId": "ru-ivanov-apollo-study",
        "relation": [
          "Иванов выполнил эскиз маслом на бумаге, укреплённой на холсте. Музей отдельно указывает картину из Третьяковской галереи, к которой относится эскиз.",
          "Ivanov made this study in oil on paper mounted on canvas. The museum separately identifies the painting in the Tretyakov Gallery for which the study was made."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/17_19/ivanov_a._a._apollon_giacint_i_kiparis_zanimayuschiesya_muzikoy_i_peniem._1831._zh-5262/index.php"
      }
    ]
  },
  {
    "id": "zinaida-gippius",
    "name": [
      "Зинаида Гиппиус",
      "Zinaida Gippius"
    ],
    "role": [
      "Поэтесса",
      "Poet"
    ],
    "links": [
      {
        "workId": "ru-bakst-gippius",
        "relation": [
          "На рисунке Бакста 1906 года поэтесса Зинаида Гиппиус сидит в чёрном костюме-тройке.",
          "In Bakst’s 1906 drawing, the poet Zinaida Gippius sits in a black three-piece suit."
        ],
        "kind": "depicted",
        "url": "https://my.tretyakov.ru/app/masterpiece/21537"
      },
      {
        "workId": "yar-voitynskaya-gippius",
        "relation": [
          "Ярославский художественный музей датирует литографический портрет Гиппиус работы Надежды Войтинской-Левидовой 1909 годом.",
          "The Yaroslavl Art Museum dates Nadezhda Voitynskaya-Levidova’s lithograph of Gippius to 1909."
        ],
        "kind": "depicted",
        "url": "https://yarartmuseum.ru/about/collections/engraving/#:~:text=%D0%9F%D0%BE%D1%80%D1%82%D1%80%D0%B5%D1%82%20%D0%97%D0%B8%D0%BD%D0%B0%D0%B8%D0%B4%D1%8B%20%D0%93%D0%B8%D0%BF%D0%BF%D0%B8%D1%83%D1%81."
      }
    ]
  },
  {
    "id": "natalia-goncharova",
    "name": [
      "Наталия Гончарова",
      "Natalia Goncharova"
    ],
    "role": [
      "Художница и сценограф",
      "Painter and stage designer"
    ],
    "links": [
      {
        "workId": "ru-goncharova-magus",
        "relation": [
          "Гончарова придумала костюм Волхва для «Литургии». В эскизах к этому неосуществлённому балету она передавала блеск смальты с помощью фольги.",
          "Goncharova designed the Magus’s costume for Liturgy. In sketches for this unrealised ballet she used foil to evoke the glint of mosaic glass."
        ],
        "kind": "designer",
        "url": "https://my.tretyakov.ru/app/masterpiece/9007"
      },
      {
        "workId": "ru-goncharova-laundresses",
        "relation": [
          "«Прачки» — картина Гончаровой 1911 года. Русский музей относит её к периоду неопримитивизма.",
          "Goncharova painted The Laundresses in 1911. The Russian Museum places it in her Neo-Primitivist period."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/goncharova_ns_prachki_1911_zb1321/index.php"
      }
    ]
  },
  {
    "id": "sergei-shchukin",
    "name": [
      "Сергей Щукин",
      "Sergei Shchukin"
    ],
    "role": [
      "Коллекционер",
      "Art collector"
    ],
    "links": [
      {
        "workId": "ru-vangogh-arles-arena",
        "relation": [
          "В записи за 1918 год «Арена в Арле» значится за собранием Сергея Щукина. Эрмитаж упомянут под 1931 годом.",
          "The 1918 entry places Arena at Arles in Sergei Shchukin’s collection. The Hermitage appears under 1931."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/arena_in_arles.php"
      },
      {
        "workId": "ru-matisse-tableware-fruit",
        "relation": [
          "Каталог прослеживает путь натюрморта из собрания Сергея Щукина. Дата 1948 относится к Эрмитажу.",
          "The catalogue traces the still life back to Sergei Shchukin. The date 1948 refers to the Hermitage."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dishes_and_fruit_on_a_red_black_carpet.php"
      },
      {
        "workId": "ru-matisse-pink-studio",
        "relation": [
          "На странице выставки Сергея Щукина фонд подписывает именно «Розовую мастерскую» 1911 года из ГМИИ. Даты покупки в подписи нет.",
          "The page for the Sergei Shchukin exhibition identifies the Pushkin Museum’s 1911 Pink Studio. The caption gives no purchase date."
        ],
        "kind": "exhibition-context",
        "url": "https://www.fondationlouisvuitton.fr/en/events/icons-of-modern-art-the-shchukin-collection"
      },
      {
        "workId": "ru-monet-white-water-lilies",
        "relation": [
          "ГМИИ называет «Белые кувшинки» среди картин Моне из коллекции Сергея Щукина.",
          "The Pushkin Museum lists White Water Lilies among the works by Monet in Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
      },
      {
        "workId": "ru-monet-rouen-midday",
        "relation": [
          "В публикации о собрании Сергея Щукина у Руанского собора указано время суток. Это полдень.",
          "The publication on Sergei Shchukin’s collection identifies the midday view of Rouen Cathedral."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
      },
      {
        "workId": "ru-monet-luncheon-pushkin",
        "relation": [
          "В перечне ГМИИ о Моне у Сергея Щукина назван «Завтрак на траве». Сверьте автора с названием публикации.",
          "The Pushkin publication on Monet in Sergei Shchukin’s collection lists Luncheon on the Grass. Check the artist in the publication title."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
      },
      {
        "workId": "ru-matisse-dance",
        "relation": [
          "Сергей Щукин указан в графе «Собиратель» для «Танца». У панно номер 9673.",
          "Sergei Shchukin is identified as the collector of Dance. The panel is numbered 9673."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dance/index.php"
      },
      {
        "workId": "ru-matisse-music",
        "relation": [
          "В записи о происхождении «Музыки» указано, что Сергей Щукин приобрёл панно у самого Матисса.",
          "The provenance of Music says that Sergei Shchukin acquired the panel directly from Matisse."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/music/index.php"
      },
      {
        "workId": "ru-matisse-red-room",
        "relation": [
          "Под обоими названиями картины каталог даёт одного собирателя, Сергея Ивановича Щукина.",
          "The catalogue gives both titles of this painting and identifies a single collector, Sergei Ivanovich Shchukin."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/red_room%20.php"
      },
      {
        "workId": "ru-matisse-conversation",
        "relation": [
          "В истории «Разговора» рядом с собранием Сергея Щукина стоит 1918 год. Возле Эрмитажа указан 1930 год.",
          "The entry for Conversation pairs Sergei Shchukin’s collection with 1918 and the Hermitage with 1930."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/conversation.php"
      },
      {
        "workId": "ru-picasso-two-sisters",
        "relation": [
          "«Две сестры» и «Свидание» обозначают одну картину из собрания Сергея Щукина под номером 9071.",
          "Two Sisters and The Meeting refer to one painting from Sergei Shchukin’s collection, number 9071."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/two_sisters_rendezvous.php"
      },
      {
        "workId": "ru-picasso-brickworks",
        "relation": [
          "У картины с двумя названиями фабрики запись за 1918 год указывает собрание Сергея Щукина.",
          "The 1918 entry places the painting with two factory titles in Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/brick_factory_in_tortosa.php"
      },
      {
        "workId": "ru-picasso-dryad",
        "relation": [
          "После строки о собрании Сергея Щукина в истории «Дриады» идут Наркомпрос в 1932 году и Эрмитаж в 1934-м.",
          "The entry for Dryad lists Sergei Shchukin’s collection, then the education commissariat in 1932 and the Hermitage in 1934."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/dryad.php"
      },
      {
        "workId": "ru-picasso-three-women",
        "relation": [
          "У картины «Три женщины» собрание Сергея Щукина отмечено в 1918 году. В Эрмитаж полотно поступило в 1948-м.",
          "Three Women is recorded in Sergei Shchukin’s collection in 1918. It entered the Hermitage in 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/three_women.php"
      },
      {
        "workId": "ru-monet-lady-garden",
        "relation": [
          "В каталоге «Дамы в саду» за строкой о собрании Сергея Щукина следует поступление в Эрмитаж в 1930 году.",
          "The entry for Lady in the Garden names Sergei Shchukin’s collection and records the painting’s arrival at the Hermitage in 1930."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/woman_in_the_garden.php"
      },
      {
        "workId": "ru-vangogh-etten-garden",
        "relation": [
          "«Арльские дамы» указаны в каталоге под тем же номером 9116, что и «Воспоминание о саде в Эттене» из собрания Сергея Щукина.",
          "Ladies of Arles shares number 9116 with Memory of the Garden at Etten from Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/reminiscence_of_the_garden_at_etten.php"
      },
      {
        "workId": "ru-gauguin-women-seashore",
        "relation": [
          "У картины с подзаголовком «Материнство» в графе происхождения стоит сокращение «из собр. С.И. Щукина».",
          "The provenance for the painting also known as Maternity abbreviates the credit to Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/motherhood.php"
      },
      {
        "workId": "ru-cezanne-lady-blue",
        "relation": [
          "Сергей Щукин указан у «Дамы в голубом» Сезанна. В записи за 1948 год назван Эрмитаж.",
          "Sergei Shchukin is listed for Cézanne’s Lady in Blue. The 1948 entry names the Hermitage."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/woman_in_blue/index.php"
      },
      {
        "workId": "ru-pushkin-monet-belle-ile",
        "relation": [
          "В публикации ГМИИ о Моне у Сергея Щукина картина названа «Скалы в Бель-Иль». В каталоге есть и второе название.",
          "The Pushkin publication on Monet in Sergei Shchukin’s collection calls this work Rocks at Belle-Île. The catalogue gives a second title."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
      },
      {
        "workId": "ru-pushkin-monet-lilacs",
        "relation": [
          "ГМИИ включает «Сирень на солнце» в перечень полотен Моне из собрания Сергея Щукина.",
          "The Pushkin Museum includes Lilacs in the Sun in its list of Monet paintings from Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/publications/2019/schukin_monet/index.php?lang=ru"
      },
      {
        "workId": "ru-matisse-collioure",
        "relation": [
          "В записи за 1918 год «Вид Коллиура» назван среди работ из собрания Сергея Щукина.",
          "The 1918 entry identifies View of Collioure as a work from Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/view_of_collioure.php"
      },
      {
        "workId": "ru-matisse-game-bowls",
        "relation": [
          "В каталоге картины из собрания Сергея Щукина приведены варианты названия «Игра в шары» и «Игра в мяч».",
          "Sergei Shchukin owned this painting, for which the catalogue preserves two titles referring to the ball game."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/bowling.php"
      },
      {
        "workId": "ru-matisse-amido",
        "relation": [
          "В истории портрета Амидо после собрания Сергея Щукина указаны Наркомпрос и Эрмитаж. У каждой записи свой год.",
          "The provenance of Amido names Sergei Shchukin’s collection, the education commissariat and the Hermitage. Each entry has a separate date."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/marokkanets_amida.php"
      },
      {
        "workId": "ru-matisse-tulips",
        "relation": [
          "Сергей Щукин указан у «Девушки с тюльпанами» в записи за 1918 год. У Эрмитажа стоит 1948 год.",
          "The entry for Girl with Tulips names Sergei Shchukin for 1918 and the Hermitage for 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/girl_with_tulips.php"
      },
      {
        "workId": "ru-matisse-blue-cloth",
        "relation": [
          "За коротким и развёрнутым названиями натюрморта из собрания Сергея Щукина стоит один номер 6569.",
          "The short and long titles of this still life from Sergei Shchukin’s collection share the number 6569."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/still_life_with_blue_cloth.php"
      },
      {
        "workId": "ru-picasso-benet-soler",
        "relation": [
          "Оба названия портрета в чёрном сюртуке относятся к одному полотну из собрания Сергея Щукина.",
          "Both titles of the portrait in a black frock coat refer to a single canvas from Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/portrait_of_bennett_soler.php"
      },
      {
        "workId": "ru-picasso-absinthe",
        "relation": [
          "В хронологии указано, что в 1911 году Сергей Щукин купил «Любительницу абсента». В 1918 году собрание национализировали.",
          "The chronology records Sergei Shchukin’s purchase of The Absinthe Drinker in 1911 and the nationalisation of the collection in 1918."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/absinthe_drinker/index.php"
      },
      {
        "workId": "ru-gauguin-baby",
        "relation": [
          "Для «Младенца» из собрания Сергея Щукина каталог разделяет два года, 1918 и 1930. Второй относится к Эрмитажу.",
          "The catalogue gives two years for The Baby from Sergei Shchukin’s collection, 1918 and 1930. The second refers to the Hermitage."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/baby/index.php"
      },
      {
        "workId": "ru-gauguin-sunflowers",
        "relation": [
          "В записи «Подсолнечников» Гогена за 1918 год названо собрание Сергея Щукина.",
          "The 1918 entry for Gauguin’s Sunflowers names Sergei Shchukin’s collection."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/sunflowers.php"
      },
      {
        "workId": "ru-derain-martigues",
        "relation": [
          "В 1918 году у «Мартига» указано собрание Сергея Щукина. Вторая дата, 1948 год, относится к Эрмитажу.",
          "The 1918 entry for Martigues names Sergei Shchukin’s collection. The second date, 1948, refers to the Hermitage."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/d/deren_a/martigues.php"
      },
      {
        "workId": "ru-monet-dieppe-cliffs",
        "relation": [
          "Каталог связывает пейзаж Моне с собранием Сергея Щукина в записи за 1918 год. В Эрмитаже он с 1948 года.",
          "The catalogue connects Monet’s landscape to Sergei Shchukin’s collection in the 1918 entry. It entered the Hermitage in 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/on_the_steep_banks_near_dieppe.php"
      },
      {
        "workId": "ru-gauguin-idol",
        "relation": [
          "Парижская галерея Амбруаза Воллара и московское собрание Сергея Щукина перечислены отдельно. У Щукина указан 1918 год.",
          "The record lists Ambroise Vollard’s gallery in Paris separately from Sergei Shchukin’s collection in Moscow. The latter entry gives 1918."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/rave_te_hiti_aamu/index.php"
      },
      {
        "workId": "ru-gauguin-month-of-mary",
        "relation": [
          "В строке происхождения фамилия искажена. Поле «Собиратель» даёт полное имя — Щукин Сергей Иванович.",
          "The surname is misspelled in the provenance line. The separate collector field identifies Sergei Ivanovich Shchukin in full."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/te_avae_no_marie.php"
      },
      {
        "workId": "ru-gauguin-picking-fruit",
        "relation": [
          "Музей прослеживает картину до собрания Сергея Щукина. Дата 1897 относится к созданию, 1918 — к записи о собрании.",
          "The museum traces the painting to Sergei Shchukin’s collection. The year 1897 dates the painting and 1918 dates the collection entry."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/man_who_gathers_the_fruit_of_the_tree.php"
      },
      {
        "workId": "ru-gauguin-tahitian-scene",
        "relation": [
          "У «Сцены из жизни таитян» каталог указывает собрание Сергея Щукина в 1918 году и Эрмитаж в 1930-м.",
          "For Scene from Tahitian Life, the catalogue records Sergei Shchukin’s collection in 1918 and the Hermitage in 1930."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/scene_from_tahitian_life/index.php"
      },
      {
        "workId": "ru-matisse-calla-lilies",
        "relation": [
          "В 1918 году отмечено собрание Сергея Щукина, в 1932-м — Наркомпрос. Эрмитаж указан с 1934 года.",
          "The record names Sergei Shchukin’s collection in 1918 and the People’s Commissariat for Education in 1932. It lists the Hermitage from 1934."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/callas.php"
      },
      {
        "workId": "ru-matisse-irises",
        "relation": [
          "В истории ирисов из собрания Сергея Щукина есть две даты. Каталог указывает собрание в 1918 году и Эрмитаж в 1948-м.",
          "Two dates mark the provenance of the irises. The catalogue gives Sergei Shchukin’s collection in 1918 and the Hermitage in 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/vase_with_irises.php"
      },
      {
        "workId": "ru-matisse-wife-1913",
        "relation": [
          "Поле «Собиратель» называет Сергея Ивановича Щукина. В названии портрета указана жена Матисса.",
          "The collector field names Sergei Ivanovich Shchukin. The title identifies the artist’s wife as the subject."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/portrait_of_the_artist_wife.php"
      }
    ]
  },
  {
    "id": "ivan-morozov",
    "name": [
      "Иван Морозов",
      "Ivan Morozov"
    ],
    "role": [
      "Коллекционер",
      "Art collector"
    ],
    "links": [
      {
        "workId": "ru-gauguin-great-buddha",
        "relation": [
          "У «Великого Будды» в каталоге фонда стоит имя Ивана Морозова и дата 10 октября 1908 года.",
          "The foundation’s label for The Great Buddha names Ivan Morozov and gives the date 10 October 1908."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=41"
      },
      {
        "workId": "ru-picasso-acrobat-ball",
        "relation": [
          "Иван Морозов купил «Девочку на шаре» в 1913 году из собрания Гертруды и Лео Стайнов.",
          "Ivan Morozov bought Young Acrobat on a Ball from the collection of Gertrude and Leo Stein in 1913."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/events/archive/2022/exhibitions/morozov/index.php"
      },
      {
        "workId": "ru-cezanne-bathers-pushkin",
        "relation": [
          "На странице 47 парижского досье у «Купания» стоит дата 5 октября 1909 года и имя Ивана Морозова.",
          "On page 47 of the Paris dossier the entry for Bathers gives Ivan Morozov’s name and the date 5 October 1909."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=47"
      },
      {
        "workId": "ru-matisse-fruit-bronze",
        "relation": [
          "Иван Морозов заказал «Фрукты и бронзу» 12 мая 1909 года. На той же странице есть второй заказ Матиссу.",
          "Ivan Morozov commissioned Fruit and Bronze on 12 May 1909. The same page records another Matisse commission."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=57"
      },
      {
        "workId": "ru-renoir-jeanne-samary-pushkin",
        "relation": [
          "К собранию Ивана Морозова относится небольшой портрет 1877 года. У его имени стоит дата 26 ноября 1904 года.",
          "The small portrait of 1877 belonged to Ivan Morozov. His name appears beside the date 26 November 1904."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=33"
      },
      {
        "workId": "ru-gauguin-flowers-of-france",
        "relation": [
          "На странице 41 рядом с «Великим Буддой» у «Цветов Франции» указана своя дата в собрании Ивана Морозова, 29 апреля 1908 года.",
          "On page 41 Flowers of France appears beside The Great Buddha. Its own entry in Ivan Morozov’s collection is dated 29 April 1908."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=41"
      },
      {
        "workId": "ru-picasso-vollard-pushkin",
        "relation": [
          "ГМИИ относит портрет Ж-3401 к собранию Ивана Морозова до 1919 года. Две записи музея дают ширину 65,5 и 66 см.",
          "The Pushkin Museum places Ж-3401 in Ivan Morozov’s collection until 1919. Its two records give widths of 65.5 and 66 cm."
        ],
        "kind": "former-collection",
        "url": "https://pushkinmuseum.art/data/fonds/europe_and_america/j/1001_2000/zh_3401/index.php?lang=ru"
      },
      {
        "workId": "ru-vangogh-prison-courtyard",
        "relation": [
          "Для «Прогулки заключенных» фонд приводит точную дату приобретения Иваном Морозовым, 23 октября 1909 года.",
          "The foundation dates Ivan Morozov’s acquisition of The Prison Courtyard to 23 October 1909."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=53"
      },
      {
        "workId": "ru-gauguin-cafe-arles",
        "relation": [
          "У «Кафе в Арле» рядом с именем Ивана Морозова стоит 10 октября 1908 года. Та же дата есть у «Великого Будды».",
          "Café at Arles carries the date 10 October 1908 beside Ivan Morozov’s name. The same date appears for The Great Buddha."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=40"
      },
      {
        "workId": "ru-derain-drying-sails",
        "relation": [
          "Подпись к «Просушке парусов» называет Ивана Морозова. Осенью 1907 года у его имени стоит точная дата 5 октября.",
          "The label for Drying the Sails names Ivan Morozov and dates the entry to 5 October 1907."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43"
      },
      {
        "workId": "ru-monet-montgeron-pond",
        "relation": [
          "К пейзажу с прудом каталог даёт имя Ивана Абрамовича Морозова. Сверьте номер ГМНЗИ 367.",
          "The catalogue names Ivan Abramovich Morozov for the pond scene. Check the former museum number 367."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/shore_of_the_pond_in_montgeron.php"
      },
      {
        "workId": "ru-monet-montgeron-garden",
        "relation": [
          "Иван Морозов собирал оба вида Монжерона. У «Уголка сада» номер ГМНЗИ 368, следующий за пейзажем с прудом.",
          "Ivan Morozov collected both Montgeron views. The garden scene bears the former museum number 368, immediately after the pond."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/corner_of_the_garden_in_montgeron.php"
      },
      {
        "workId": "ru-gauguin-woman-fruit",
        "relation": [
          "В разделе «Собиратель» под полным названием картины указан Иван Абрамович Морозов.",
          "The collector section gives Ivan Abramovich Morozov’s name under the full title of Woman Holding a Fruit."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/eu_haere_ia_oe/index.php"
      },
      {
        "workId": "ru-gauguin-nave-nave-moe",
        "relation": [
          "Имя Ивана Морозова стоит в записи за 1918 год. Покупка лота 23 в Париже в 1895 году относится к другому владельцу.",
          "Ivan Morozov appears in the entry for 1918. A different owner bought lot 23 in Paris in 1895."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/nave_nave_moe/index.php"
      },
      {
        "workId": "ru-cezanne-blue-landscape",
        "relation": [
          "Каталог отмечает «Голубой пейзаж» в собрании Ивана Морозова в 1918 году. В 1948 году картина поступила в Эрмитаж.",
          "The catalogue lists Blue Landscape in Ivan Morozov’s collection in 1918. It entered the Hermitage in 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/blue_landscape.php"
      },
      {
        "workId": "ru-cezanne-victoire-hermitage",
        "relation": [
          "У этого вида горы Сент-Виктуар каталог называет собирателем Ивана Морозова. В Эрмитаже у картины номер 8991.",
          "The catalogue names Ivan Morozov as the collector of this view of Mont Sainte-Victoire. Its Hermitage number is 8991."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/mount_st_victoria.php"
      },
      {
        "workId": "ru-monet-waterloo-fog",
        "relation": [
          "В ноябре 1906 года Иван Морозов купил «Мост Ватерлоо» в галерее Дюран-Рюэля. Дату даёт хронология картины.",
          "The chronology records Ivan Morozov’s purchase of Waterloo Bridge from Durand-Ruel in November 1906."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/waterloo_bridge_fog_effect/index.php"
      },
      {
        "workId": "ru-renoir-girl-fan",
        "relation": [
          "В строке «Собиратель» у «Девушки с веером» полностью приведено имя Ивана Абрамовича Морозова.",
          "The collector entry for Girl with a Fan spells out Ivan Abramovich Morozov’s full name."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/girl_with_a_fan.php"
      },
      {
        "workId": "ru-vangogh-cottages",
        "relation": [
          "У «Хижин» с эрмитажным номером 9117 каталог называет Ивана Морозова.",
          "The catalogue names Ivan Morozov for Cottages, Hermitage number 9117."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gogh_vincent_van/hut.php"
      },
      {
        "workId": "ru-gauguin-tahitian-pastorals",
        "relation": [
          "С апреля 1908 года «Таитянские пасторали» входили в собрание Ивана Морозова. Музей указывает покупку у Воллара.",
          "Tahitian Pastorals entered Ivan Morozov’s collection in April 1908. The museum identifies Vollard as the seller."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/pastorales/index.php"
      },
      {
        "workId": "ru-levitan-silence",
        "relation": [
          "«Тишина» из собрания Ивана Морозова поступила в Русский музей через Государственный музейный фонд в 1927 году.",
          "Silence came to the Russian Museum from Ivan Morozov’s collection via the State Museum Fund in 1927."
        ],
        "kind": "former-collection",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_ii_tishina_1898_zh_4276/index.php"
      },
      {
        "workId": "ru-pushkin-matisse-tangier",
        "relation": [
          "На странице 56 «Вид из окна» открывает триптих Матисса. В подписи к заказу Ивана Морозова указана весна 1911 года.",
          "On page 56 View from the Window is the first panel listed for the triptych Ivan Morozov commissioned in spring 1911."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=56"
      },
      {
        "workId": "ru-pushkin-matisse-zorah",
        "relation": [
          "В досье у «Зоры на террасе» есть две даты. Иван Морозов заказал триптих весной 1911 года. Возле имени владельца стоит 1913 год.",
          "The dossier gives two dates for Zorah on the Terrace. Ivan Morozov commissioned the triptych in spring 1911. The collection entry reads 1913."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=56"
      },
      {
        "workId": "ru-pushkin-matisse-kasbah",
        "relation": [
          "«Вход в Касбу» завершает перечень трёх холстов, заказанных Иваном Морозовым весной 1911 года.",
          "Entrance to the Kasbah completes the list of three canvases Ivan Morozov commissioned in spring 1911."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=56"
      },
      {
        "workId": "ru-derain-road",
        "relation": [
          "Среди работ Дерена у Ивана Морозова каталог отмечает «Дорогу среди гор» под номером 9126.",
          "Among the works by Derain that Ivan Morozov collected, the catalogue identifies Road in the Mountains as number 9126."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/d/deren_a/road_in_the_mountains.php"
      },
      {
        "workId": "ru-bonnard-paris-evening",
        "relation": [
          "В записи о «Вечере в Париже» музей называет Ивана Абрамовича Морозова. В 1948 году картина вошла в Эрмитаж.",
          "The record for Evening in Paris names Ivan Abramovich Morozov. The canvas entered the Hermitage in 1948."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/evening_in_paris.php"
      },
      {
        "workId": "ru-bonnard-paris-morning",
        "relation": [
          "В записи об «Утре» за 1918 год назван Иван Морозов. Номер Эрмитажа 9107 помогает различить парижские виды Боннара.",
          "The 1918 entry for Morning names Ivan Morozov. Hermitage number 9107 helps distinguish Bonnard’s Paris views."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/morning_in_paris.php"
      },
      {
        "workId": "ru-bonnard-little-fauns",
        "relation": [
          "Собрание Ивана Морозова указано в записи за 1918 год. В Эрмитаже «Маленьких фавнов» учитывают под № 9106.",
          "The 1918 entry names Ivan Morozov’s collection. The Hermitage records Little Fauns as no. 9106."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/beginning_of_spring_small_fauns/index.php"
      },
      {
        "workId": "ru-bonnard-dauphine",
        "relation": [
          "В истории пейзажа после собрания Ивана Морозова указаны Наркомпрос в 1933 году и Эрмитаж в 1934-м.",
          "After Ivan Morozov’s collection, the provenance lists the People’s Commissariat for Education in 1933 and the Hermitage in 1934."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/landscape_in_dauphine.php"
      },
      {
        "workId": "ru-bonnard-train-barges",
        "relation": [
          "Отметка о собрании Ивана Морозова датирована 1918 годом. Для Эрмитажа каталог указывает 1930 год.",
          "The entry for Ivan Morozov’s collection is dated 1918. The Hermitage entry gives 1930."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/train_and_bardes.php"
      },
      {
        "workId": "ru-bonnard-paris-corner",
        "relation": [
          "«Уголок Парижа» происходит из собрания Ивана Морозова. Для идентификации нужен номер Эрмитажа 9025.",
          "A Corner of Paris came from Ivan Morozov’s collection. Its identifying Hermitage number is 9025."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/area_of_paris.php"
      },
      {
        "workId": "ru-gauguin-yellow-ground",
        "relation": [
          "В истории «Трёх женщин» за 1918 год указано собрание Ивана Морозова. В 1932 году упомянут Наркомпрос, в 1934-м — Эрмитаж.",
          "The 1918 entry for Three Women names Ivan Morozov’s collection. The record lists the People’s Commissariat for Education in 1932 and the Hermitage in 1934."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/three_taityanki.php"
      },
      {
        "workId": "ru-gauguin-foot-mountain",
        "relation": [
          "Иван Абрамович Морозов указан в отдельном поле «Собиратель». Номер пейзажа в Эрмитаже — 8977.",
          "The separate collector field names Ivan Abramovich Morozov. The Hermitage identifies the landscape as no. 8977."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/fatata_te_moua.php"
      }
    ]
  },
  {
    "id": "mikhail-morozov",
    "name": [
      "Михаил Морозов",
      "Mikhail Morozov"
    ],
    "role": [
      "Коллекционер",
      "Art collector"
    ],
    "links": [
      {
        "workId": "ru-manet-guinguette",
        "relation": [
          "В подписи к La Guinguette указан Михаил Морозов. Высота в парижском досье 72,4 см, в карточке ГМИИ 72 см.",
          "The caption for La Guinguette names Mikhail Morozov. The Paris dossier gives a height of 72.4 cm and the Pushkin record gives 72 cm."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=34"
      },
      {
        "workId": "ru-munch-white-night",
        "relation": [
          "В графе «Прежний владелец» для Ж-3437 музей приводит полное имя Михаила Абрамовича Морозова.",
          "The former owner field for Ж-3437 spells out Mikhail Abramovich Morozov’s full name."
        ],
        "kind": "former-collection",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77337"
      },
      {
        "workId": "ru-vangogh-seascape-saintes-maries",
        "relation": [
          "Для морского пейзажа 1888 года парижская этикетка называет Михаила Морозова и 1901 год.",
          "For the 1888 seascape the Paris label names Mikhail Morozov and gives the year 1901."
        ],
        "kind": "former-collection",
        "url": "https://presse.fondationlouisvuitton.fr/download/?n=4fa811ca819a31ba5ee459db82f61617-pdf&picid=19425#page=43"
      },
      {
        "workId": "ru-renoir-jeanne-samary-full",
        "relation": [
          "Михаил Морозов купил портрет в рост в галерее Бернхейм-Жен в 1902 году. Это запись о покупке в хронологии картины.",
          "Mikhail Morozov bought the full-length portrait from Bernheim-Jeune in 1902. The purchase appears in the painting’s chronology."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/r/renoir_pierre_auguste/portrait_of_actress_jeanne_samari/index.php"
      },
      {
        "workId": "ru-monet-poppies",
        "relation": [
          "В истории «Поля маков» упомянуты Михаил и Маргарита Морозовы. У имени Маргариты стоит дата 1903.",
          "The provenance of Poppy Field names Mikhail and Margarita Morozov. Margarita’s name is followed by the date 1903."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/m/monet_claude/poppy_field.php"
      },
      {
        "workId": "ru-bonnard-over-fence",
        "relation": [
          "Музей называет Михаила Морозова и отдельно Маргариту Морозову с 1903 года. Номер картины в Эрмитаже — 7709.",
          "The record names Mikhail Morozov and separately credits Margarita Morozova from 1903. The Hermitage number is 7709."
        ],
        "kind": "former-collection",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/over_the_fence/index.php"
      }
    ]
  },
  {
    "id": "paul-gauguin",
    "name": [
      "Поль Гоген",
      "Paul Gauguin"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-gauguin-great-buddha",
        "relation": [
          "У Гогена «Великий Будда» написан на вертикальном холсте высотой 134 см.",
          "Gauguin’s Great Buddha is a vertical canvas 134 cm tall."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78115"
      },
      {
        "workId": "ru-gauguin-flowers-of-france",
        "relation": [
          "В карточке Гогена за 1891 год перед переводом «Цветы Франции» стоит заглавие TE TIARE FARANI.",
          "Gauguin’s 1891 record gives the title TE TIARE FARANI before its translation, Flowers of France."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78107"
      },
      {
        "workId": "ru-gauguin-cafe-arles",
        "relation": [
          "Гоген написал «Кафе в Арле» в 1888 году. В ГМИИ холст хранится под номером Ж-3367.",
          "Gauguin painted Café at Arles in 1888. The Pushkin Museum lists it as Ж-3367."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78105"
      },
      {
        "workId": "ru-gauguin-woman-fruit",
        "relation": [
          "У работы Гогена 1893 года в заголовке сохранено название Eu haere ia oe.",
          "The record keeps the title Eu haere ia oe alongside the translated title of Gauguin’s 1893 painting."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/eu_haere_ia_oe/index.php"
      },
      {
        "workId": "ru-gauguin-nave-nave-moe",
        "relation": [
          "В скобках после «Чудесного источника» Гогена указано второе название Nave nave moe.",
          "The catalogue gives Nave nave moe in parentheses after the translated title of Gauguin’s The Miraculous Spring."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/nave_nave_moe/index.php"
      },
      {
        "workId": "ru-gauguin-tahitian-pastorals",
        "relation": [
          "Каталог датирует «Таитянские пасторали» Гогена 1892 годом. В надписи на картине читается 1893.",
          "The catalogue dates Gauguin’s Tahitian Pastorals to 1892. The inscription reads 1893."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/pastorales/index.php"
      },
      {
        "workId": "ru-gauguin-women-seashore",
        "relation": [
          "«Материнство» — второе название картины Гогена «Женщины на берегу моря» 1899 года.",
          "Maternity is the alternative title of Gauguin’s 1899 Women on the Seashore."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/motherhood.php"
      },
      {
        "workId": "ru-gauguin-baby",
        "relation": [
          "Для картины Гогена 1896 года каталог приводит названия «Младенец» и «Рождество».",
          "The catalogue gives two titles for this 1896 painting by Gauguin, The Baby and Nativity."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/baby/index.php"
      },
      {
        "workId": "ru-gauguin-sunflowers",
        "relation": [
          "Эти «Подсолнечники» написал Поль Гоген. У картины с номером 6516 стоит 1901 год.",
          "Paul Gauguin painted these Sunflowers. The record for number 6516 gives the year 1901."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/sunflowers.php"
      },
      {
        "workId": "ru-gauguin-idol",
        "relation": [
          "В заглавии «Идола» Гогена каталог печатает «aamu». В расшифровке надписи на картине последняя часть названия читается «aavu».",
          "The catalogue title of Gauguin’s Idol ends in “aamu”. The transcription of the inscription on the painting reads “aavu”."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/rave_te_hiti_aamu/index.php"
      },
      {
        "workId": "ru-gauguin-month-of-mary",
        "relation": [
          "Гоген написал «Месяц Марии» в 1899 году. В скобках каталог поясняет сюжет — женщина с цветами в руках.",
          "Gauguin painted The Month of Mary in 1899. The catalogue adds the subject in parentheses, a woman holding flowers."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/te_avae_no_marie.php"
      },
      {
        "workId": "ru-gauguin-picking-fruit",
        "relation": [
          "Гоген выбрал вертикальный формат для сцены сбора плодов. Полотно датировано 1897 годом.",
          "Gauguin chose a vertical format for this fruit-picking scene. The canvas is dated 1897."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/man_who_gathers_the_fruit_of_the_tree.php"
      },
      {
        "workId": "ru-gauguin-tahitian-scene",
        "relation": [
          "«Сцену из жизни таитян» Гоген написал в 1896 году на холсте шириной 125,7 см.",
          "Gauguin painted Scene from Tahitian Life on a canvas 125.7 cm wide in 1896."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/scene_from_tahitian_life/index.php"
      },
      {
        "workId": "ru-gauguin-yellow-ground",
        "relation": [
          "В названии работы Гогена 1899 года обозначены и число фигур, и цвет фона.",
          "The title of Gauguin’s 1899 painting gives both the number of figures and the colour of the background."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/three_taityanki.php"
      },
      {
        "workId": "ru-gauguin-foot-mountain",
        "relation": [
          "В карточке пейзажа Гогена 1892 года название «Большое дерево» стоит в скобках после «У подножия горы».",
          "In the record for Gauguin’s 1892 landscape, The Great Tree appears in parentheses after At the Foot of the Mountain."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/g/gauguin_paul/fatata_te_moua.php"
      }
    ]
  },
  {
    "id": "henri-matisse",
    "name": [
      "Анри Матисс",
      "Henri Matisse"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-matisse-tableware-fruit",
        "relation": [
          "В названии натюрморта Матисса 1906 года перечислены посуда, фрукты и красно-чёрный ковёр.",
          "The title of Matisse’s 1906 still life names the tableware, fruit and red and black carpet."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dishes_and_fruit_on_a_red_black_carpet.php"
      },
      {
        "workId": "ru-matisse-pink-studio",
        "relation": [
          "У картины Матисса 1911 года два названия. ГМИИ приводит их в одной записи Ж-3295.",
          "Matisse’s painting of 1911 has two titles. The Pushkin Museum lists them together under Ж-3295."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78208"
      },
      {
        "workId": "ru-matisse-fruit-bronze",
        "relation": [
          "ГМИИ датирует натюрморт Матисса «Фрукты и бронза» 1909–1910 годами.",
          "The Pushkin Museum dates Matisse’s Fruit and Bronze to 1909–1910."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78207"
      },
      {
        "workId": "ru-matisse-dance",
        "relation": [
          "Панно «Танец» Матисса имеет ширину 390 см. В карточке стоит 1910 год.",
          "Matisse’s Dance measures 390 cm across. The record dates the panel to 1910."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/dance/index.php"
      },
      {
        "workId": "ru-matisse-music",
        "relation": [
          "«Музыку» Матисс написал в 1910 году. Её ширина 389 см, на сантиметр меньше, чем у «Танца».",
          "Matisse painted Music in 1910. At 389 cm across, it is one centimetre narrower than Dance."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/music/index.php"
      },
      {
        "workId": "ru-matisse-red-room",
        "relation": [
          "Подзаголовок картины Матисса «Красная комната» повторяет название цвета — «Гармония в красном».",
          "The alternative title of Matisse’s Red Room repeats the color in its name, Harmony in Red."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/red_room%20.php"
      },
      {
        "workId": "ru-matisse-conversation",
        "relation": [
          "Матисс работал над «Разговором» в период, который музей обозначает 1909–1912 годами.",
          "The museum dates Matisse’s The Conversation to the period 1909–1912."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/conversation.php"
      },
      {
        "workId": "ru-pushkin-matisse-tangier",
        "relation": [
          "В заголовке картины Матисса «Вид из окна» музей уточняет город, Танжер.",
          "The museum identifies Tangier in the title of Matisse’s View from the Window."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78212"
      },
      {
        "workId": "ru-pushkin-matisse-zorah",
        "relation": [
          "У Матисса «Зора на террасе» занимает холст шириной ровно метр.",
          "Matisse painted Zorah on the Terrace on a canvas exactly one metre wide."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78213"
      },
      {
        "workId": "ru-pushkin-matisse-kasbah",
        "relation": [
          "Высота «Входа в Касбу» Матисса 116 см. «Вид из окна» при той же ширине ниже на сантиметр.",
          "Matisse’s Entrance to the Kasbah is 116 cm tall. View from the Window has the same width and is one centimetre shorter."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78214"
      },
      {
        "workId": "ru-matisse-collioure",
        "relation": [
          "«Вид Коллиура» Матисса относится к 1905 году. В каталоге он проходит под номером 8997.",
          "The record dates Matisse’s View of Collioure to 1905 and gives inventory number 8997."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/view_of_collioure.php"
      },
      {
        "workId": "ru-matisse-game-bowls",
        "relation": [
          "В 1908 году Матисс написал «Игру в шары» на холсте шириной 146,6 см.",
          "Matisse painted The Game of Bowls in 1908 on a canvas 146.6 cm wide."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/bowling.php"
      },
      {
        "workId": "ru-matisse-amido",
        "relation": [
          "Имя Амидо дано в полном названии портрета работы Матисса. В скобках стоит короткое название «Марокканец».",
          "Matisse’s full portrait title names Amido. The shorter title in parentheses is The Moroccan."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/marokkanets_amida.php"
      },
      {
        "workId": "ru-matisse-tulips",
        "relation": [
          "«Девушку с тюльпанами» Матисс написал в 1910 году. Сверьте эрмитажный номер 9056.",
          "Matisse painted Girl with Tulips in 1910. Check Hermitage number 9056."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/girl_with_tulips.php"
      },
      {
        "workId": "ru-matisse-blue-cloth",
        "relation": [
          "В развёрнутом названии работы Матисса перечислены ваза с фруктами, кувшин и стеклянный графин.",
          "The long title of Matisse’s still life lists a fruit bowl, a jug and a glass decanter."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/still_life_with_blue_cloth.php"
      },
      {
        "workId": "ru-matisse-sunflowers-vase",
        "relation": [
          "Музей датирует этот ранний букет Матисса 1898 годом. Высота холста — 46 см.",
          "The museum dates this early Matisse bouquet on a canvas 46 cm high to 1898."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/ge_7706/index.php"
      },
      {
        "workId": "ru-matisse-calla-lilies",
        "relation": [
          "К названию «Каллы» каталог добавляет два ориентира — серую вазу и веранду. Матисс написал картину в 1912 году.",
          "The title of Matisse’s Calla Lilies also mentions a grey vase and a veranda. The painting dates from 1912."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/callas.php"
      },
      {
        "workId": "ru-matisse-irises",
        "relation": [
          "В 1912 году Матисс написал «Вазу с ирисами». Ширина холста ровно один метр.",
          "Matisse painted Vase with Irises in 1912. The canvas is exactly one metre wide."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/vase_with_irises.php"
      },
      {
        "workId": "ru-matisse-wife-1913",
        "relation": [
          "Портрет жены Матисс написал в 1913 году. Музей приводит высоту холста 146,8 см.",
          "Matisse painted his wife’s portrait in 1913. The museum gives the height of the canvas as 146.8 cm."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/m/matisse_henri/portrait_of_the_artist_wife.php"
      }
    ]
  },
  {
    "id": "pablo-picasso",
    "name": [
      "Пабло Пикассо",
      "Pablo Picasso"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-picasso-acrobat-ball",
        "relation": [
          "ГМИИ датирует «Девочку на шаре» Пикассо 1905 годом. Высота холста 147 см.",
          "The Pushkin Museum dates Picasso’s Young Acrobat on a Ball to 1905. The canvas is 147 cm high."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77609"
      },
      {
        "workId": "ru-picasso-vollard-pushkin",
        "relation": [
          "На портрете 1910 года Пикассо изобразил Амбруаза Воллара. В ГМИИ номер работы Ж-3401.",
          "Picasso portrayed Ambroise Vollard in 1910. The Pushkin Museum records the painting as Ж-3401."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/77613"
      },
      {
        "workId": "ru-picasso-two-sisters",
        "relation": [
          "У «Двух сестёр» Пикассо особая основа. Холст наклеен на дерево.",
          "Picasso’s Two Sisters has an unusual support. The canvas is mounted on wood."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/two_sisters_rendezvous.php"
      },
      {
        "workId": "ru-picasso-brickworks",
        "relation": [
          "Для картины Пикассо 1909 года каталог сохраняет два названия с разными географическими ориентирами, Тортосой и Хорта-дель-Эбро.",
          "The catalogue lists two titles for Picasso’s 1909 painting, one naming Tortosa and the other Horta de Ebro."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/brick_factory_in_tortosa.php"
      },
      {
        "workId": "ru-picasso-dryad",
        "relation": [
          "«Дриада» Пикассо написана в 1908 году на высоком узком холсте 186 × 107 см.",
          "Picasso painted Dryad in 1908 on a tall canvas measuring 186 × 107 cm."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/dryad.php"
      },
      {
        "workId": "ru-picasso-three-women",
        "relation": [
          "У «Трёх женщин» Пикассо высота холста всего на полсантиметра меньше двух метров.",
          "The canvas of Picasso’s Three Women is just half a centimetre short of two metres high."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/three_women.php"
      },
      {
        "workId": "ru-picasso-benet-soler",
        "relation": [
          "Герой портрета Пикассо назван Бенетом Солером. В скобках музей сохраняет вариант «Портрет неизвестного в чёрном сюртуке».",
          "The record identifies Picasso’s sitter as Benet Soler and retains a second title calling him an unknown man in a black frock coat."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/portrait_of_bennett_soler.php"
      },
      {
        "workId": "ru-picasso-absinthe",
        "relation": [
          "«Любительницу абсента» Пикассо написал в 1901 году. Эрмитажный номер картины 9045.",
          "Picasso painted The Absinthe Drinker in 1901. Its Hermitage number is 9045."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/p/picasso_pablo/absinthe_drinker/index.php"
      }
    ]
  },
  {
    "id": "paul-cezanne",
    "name": [
      "Поль Сезанн",
      "Paul Cézanne"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-cezanne-bathers-pushkin",
        "relation": [
          "Для этой версии «Купания» Сезанн выбрал небольшой горизонтальный холст 26 × 40 см.",
          "Cézanne used a small horizontal canvas, 26 × 40 cm, for this version of Bathers."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78274"
      },
      {
        "workId": "ru-cezanne-blue-landscape",
        "relation": [
          "«Голубой пейзаж» Сезанна датирован приблизительно 1904–1906 годами. Точного года музей не называет.",
          "Cézanne’s Blue Landscape is dated to around 1904–1906. The museum gives no single year."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/blue_landscape.php"
      },
      {
        "workId": "ru-cezanne-victoire-hermitage",
        "relation": [
          "Для этой версии горы Сент-Виктуар каталог Сезанна указывает горизонтальный формат 80 × 100 см.",
          "The catalogue identifies this version of Cézanne’s Mont Sainte-Victoire by its horizontal format of 80 × 100 cm."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/mount_st_victoria.php"
      },
      {
        "workId": "ru-cezanne-lady-blue",
        "relation": [
          "У Сезанна «Дама в голубом» датирована приблизительно 1900 годом. В карточке номер 8990.",
          "Cézanne’s Lady in Blue is dated to around 1900. Its inventory number is 8990."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/s/cezanne_paul/woman_in_blue/index.php"
      }
    ]
  },
  {
    "id": "andre-derain",
    "name": [
      "Андре Дерен",
      "André Derain"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-derain-drying-sails",
        "relation": [
          "Дерен написал «Просушку парусов» в 1905 году. Ширина картины чуть больше метра.",
          "Derain painted Drying the Sails in 1905 on a canvas just over a metre wide."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78127"
      },
      {
        "workId": "ru-derain-road",
        "relation": [
          "«Дорога среди гор» Дерена написана в 1907 году. Ширина холста ровно метр.",
          "Derain painted Road in the Mountains in 1907. The canvas is one metre wide."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/d/deren_a/road_in_the_mountains.php"
      },
      {
        "workId": "ru-derain-martigues",
        "relation": [
          "Пейзаж Дерена «Мартиг» имеет второе название «Гавань в Провансе». Высота холста 141,2 см.",
          "Derain’s Martigues is also known as Harbour in Provence. The canvas measures 141.2 cm in height."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/d/deren_a/martigues.php"
      }
    ]
  },
  {
    "id": "isaac-levitan",
    "name": [
      "Исаак Левитан",
      "Isaac Levitan"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-levitan-silence",
        "relation": [
          "Левитан написал «Тишину» в 1898 году. В Русском музее у картины номер Ж-4276.",
          "Levitan painted Silence in 1898. The Russian Museum identifies it as Ж-4276."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_ii_tishina_1898_zh_4276/index.php"
      },
      {
        "workId": "ru-levitan-early-spring",
        "relation": [
          "При датировке «Ранней весны» Левитана Русский музей указывает 1898 год и ставит знак вопроса у 1899-го.",
          "The Russian Museum dates Levitan’s Early Spring to 1898 and places a question mark beside 1899."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_i._i._rannyaya_vesna._1898_9._zh-4260/index.php"
      },
      {
        "workId": "ru-levitan-cloudy-day",
        "relation": [
          "В «Хмуром дне» 1895 года Левитан использовал пастель. Музей указывает бумажную основу.",
          "Levitan used pastel for A Cloudy Day in 1895. The museum identifies the support as paper."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/levitan_i._i._hmuriy_den._1895._zh-4268/index.php"
      }
    ]
  },
  {
    "id": "pierre-bonnard",
    "name": [
      "Пьер Боннар",
      "Pierre Bonnard"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-bonnard-paris-evening",
        "relation": [
          "Боннар написал вечерний вид Парижа в 1911 году. Этот холст шириной 121 см — № 9105 в Эрмитаже.",
          "Bonnard painted this evening view of Paris in 1911. The 121 cm wide canvas is Hermitage no. 9105."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/evening_in_paris.php"
      },
      {
        "workId": "ru-bonnard-paris-morning",
        "relation": [
          "Утренний Париж Боннара занимает холст шириной 123 см. Музей учитывает его под № 9107.",
          "Bonnard’s morning view of Paris is 123 cm wide. Its Hermitage inventory number is 9107."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/morning_in_paris.php"
      },
      {
        "workId": "ru-bonnard-little-fauns",
        "relation": [
          "В заглавии Боннара к «Началу весны» добавлено уточнение «Маленькие фавны». Это холст 1909 года.",
          "Bonnard’s canvas dates from 1909. Its full title pairs The Beginning of Spring with Little Fauns."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/beginning_of_spring_small_fauns/index.php"
      },
      {
        "workId": "ru-bonnard-over-fence",
        "relation": [
          "В 1895 году Боннар написал «За забором» маслом на картоне. Ширина работы всего 35 см.",
          "Bonnard painted Over the Fence in oil on cardboard in 1895. It is just 35 cm wide."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/over_the_fence/index.php"
      },
      {
        "workId": "ru-bonnard-dauphine",
        "relation": [
          "Для вида Дофине Боннар выбрал деревянную основу. Датировка в индивидуальной карточке приблизительная, около 1899 года.",
          "Bonnard painted his view of Dauphiné on wood. The individual record dates it to about 1899."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/landscape_in_dauphine.php"
      },
      {
        "workId": "ru-bonnard-train-barges",
        "relation": [
          "У полотна Боннара два названия. В скобках после «Поезда и шаланд» музей приводит «Товарный поезд».",
          "Bonnard’s painting has two titles. The museum gives Freight Train in parentheses after Train and Barges."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/train_and_bardes.php"
      },
      {
        "workId": "ru-bonnard-paris-corner",
        "relation": [
          "Боннар выбрал для «Уголка Парижа» квадратный холст со стороной 51 см.",
          "Bonnard chose a square canvas measuring 51 cm on each side for A Corner of Paris."
        ],
        "kind": "artist",
        "url": "https://www.newestmuseum.ru/data/authors/b/bonnard_pierre/area_of_paris.php"
      },
      {
        "workId": "ru-pushkin-bonnard-early-spring",
        "relation": [
          "У московского полотна Боннара о ранней весне есть точная дата, 1912 год. Высота картины превышает три с половиной метра.",
          "The Pushkin Museum dates Bonnard’s Early Spring in the Country to 1912. The canvas stands over three and a half metres tall."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78074"
      },
      {
        "workId": "ru-pushkin-bonnard-autumn",
        "relation": [
          "Боннар связал осень со сбором фруктов. В записи Ж-3360 обе части заглавия относятся к одной картине 1912 года.",
          "Bonnard paired autumn with the fruit harvest. Both parts of the title in entry Ж-3360 refer to one painting from 1912."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78075"
      },
      {
        "workId": "ru-pushkin-bonnard-normandy",
        "relation": [
          "В названии этого летнего пейзажа Боннар указывает Нормандию. ГМИИ датирует работу приблизительно 1912 годом.",
          "The title of Bonnard’s summer landscape names Normandy. The Pushkin Museum dates the painting to about 1912."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78072"
      },
      {
        "workId": "ru-pushkin-bonnard-summer-dance",
        "relation": [
          "У второго летнего сюжета Боннара в скобках указано действие — танец. Музей даёт ширину холста 254 см.",
          "The second summer title specifies an action in parentheses, a dance. The museum records a canvas 254 cm wide."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78073"
      },
      {
        "workId": "ru-pushkin-bonnard-mirror",
        "relation": [
          "Боннар написал «Зеркало над умывальником» в 1908 году. В карточке ГМИИ отдельно указан 1948 год поступления.",
          "Bonnard painted The Mirror above the Washstand in 1908. The Pushkin Museum separately records its acquisition in 1948."
        ],
        "kind": "artist",
        "url": "https://collection.pushkinmuseum.art/entity/OBJECT/78070"
      }
    ]
  },
  {
    "id": "alexander-samokhvalov",
    "name": [
      "Александр Самохвалов",
      "Alexander Samokhvalov"
    ],
    "role": [
      "Художник",
      "Painter"
    ],
    "links": [
      {
        "workId": "ru-samokhvalov-blok",
        "relation": [
          "Самохвалов написал картину в 1964 году. О Блоке у костра рабочего пикета он знал из рассказа Маяковского.",
          "Samokhvalov painted this scene in 1964. His account of Blok at the picket line fire came from Mayakovsky."
        ],
        "kind": "artist",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/samohvalov_a._n._aleksandr_blok_v_rabochem_pikete._1964._zh-8165/index.php"
      },
      {
        "workId": "yar-samokhvalov-friends",
        "relation": [
          "Во «Встрече друзей» 1945 года Самохвалов писал маслом по холсту на фанере.",
          "For Friends Meeting in 1945, Samokhvalov painted in oil on canvas mounted on plywood."
        ],
        "kind": "artist",
        "url": "https://yarartmuseum.ru/about/collections/painting-xx-xxi/#:~:text=%D0%92%D1%81%D1%82%D1%80%D0%B5%D1%87%D0%B0%20%D0%B4%D1%80%D1%83%D0%B7%D0%B5%D0%B9"
      }
    ]
  },
  {
    "id": "igor-grabar",
    "name": [
      "Игорь Грабарь",
      "Igor Grabar"
    ],
    "role": [
      "Художник и историк искусства",
      "Painter and art historian"
    ],
    "links": [
      {
        "workId": "ru-kustodiev-grabar",
        "relation": [
          "На пастели 1916 года изображён Игорь Грабарь. В музейной справке названы его занятия живописью, историей искусства и критикой.",
          "The 1916 pastel depicts Igor Grabar. The museum identifies him as a painter, art historian and critic."
        ],
        "kind": "depicted",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/kustodiev_b._m._portret_i._e._grabarya._1916._zh-4359/index.php"
      },
      {
        "workId": "ru-repin-council",
        "relation": [
          "Русский музей цитирует оценку Грабаря. Он считал Репина главным создателем полотна и подчёркивал подчинённую роль учеников.",
          "The Russian Museum quotes Grabar’s appraisal. He regarded Repin as the principal creator of the painting and stressed the supporting role of the pupils."
        ],
        "kind": "critic",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/repin_ie_torzhestvennoe_zasedanie_gossoveta_1903_zh_4088/index.php"
      }
    ]
  }
];

// A step means that two documented roles concern the very same object.
// Never connect names by city, theme, artist surname or exhibition alone.
/** @typedef {{from:string,to:string,workId:string}} OvLinkStep */
/** @type {Map<string,OvLinkStep[]>|undefined} */
let ovContactIndex;
function ovContacts(){
  if(ovContactIndex)return ovContactIndex;
  /** @type {Map<string,string[]>} */
  const byWork=new Map();
  for(const person of OV_PEOPLE)for(const link of person.links){
    const people=byWork.get(link.workId)||[];
    people.push(person.id);
    byWork.set(link.workId,people);
  }
  /** @type {Map<string,OvLinkStep[]>} */
  const index=new Map(OV_PEOPLE.map(p=>[p.id,[]]));
  for(const workId of [...byWork.keys()].sort()){
    const people=(byWork.get(workId)||[]).sort();
    for(const from of people)for(const to of people){
      if(from!==to)index.get(from)?.push({from,to,workId});
    }
  }
  ovContactIndex=index;
  return index;
}
/** @param {string} first @returns {Map<string,OvLinkStep[]>} */
function ovReachable(first){
  const graph=ovContacts();
  /** @type {Map<string,OvLinkStep[]>} */
  const paths=new Map();
  if(!graph.has(first))return paths;
  paths.set(first,[]);
  // Insertion order is the FIFO queue. Keep the shortest proof only.
  for(const [id,path] of paths)for(const edge of graph.get(id)||[]){
    if(!paths.has(edge.to))paths.set(edge.to,[...path,edge]);
  }
  paths.delete(first);
  return paths;
}
/** Use the same evidence in reverse even if several shortest paths exist.
 * @param {string} from @param {string} to */
function ovConnection(from,to){
  return from<=to?ovReachable(from).get(to):
    ovReachable(to).get(from)?.slice().reverse().map(e=>({from:e.to,to:e.from,workId:e.workId}));
}

// The two candidates must have evidence in the very same museum document.
// A question identifies one role in this object, not a general occupation.
/** @typedef {{id:string,title:OnViewText,rounds:[string,string,string,string,OnViewText][]}} OvRoleDeck */
/** @type {OvRoleDeck[]} */
const OV_ROLE_DECKS=[
  {id:'stage',title:['За кулисами','Behind the curtain'],rounds:[
    ['ru-roerich-kiss','igor-stravinsky','vaslav-nijinsky','composer',['Кто написал музыку к балету, для которого сделан этот эскиз?','Who composed the ballet for which this set was designed?']],
    ['ru-roerich-polovtsian','nicholas-roerich','alexander-borodin','designer',['Кто создал эскиз декорации для танцевальной сцены в 1909 году?','Who designed the set for the dance scene in 1909?']],
    ['ru-serebryakova-snowflakes','alexander-benois','zinaida-serebryakova','backstage-access',['Кто помог художнице получить разрешение бывать за кулисами театра?','Who helped the artist get permission to go backstage at the theatre?']]
  ]},
  {id:'museum',title:['Из мастерской в музей','From studio to museum'],rounds:[
    ['ru-petrov-vodkin-dream','kuzma-petrov-vodkin','ilya-repin','artist',['Кто написал «Сон», вызвавший споры в печати при показе на выставке Союза русских художников?','Who painted Dream, the work that stirred debate in the press when the Union of Russian Artists exhibited it?']],
    ['ru-filonov-glebova','pavel-filonov','evdokia-glebova','artist',['Кто написал этот портрет в 1915 году?','Who painted this portrait in 1915?']],
    ['ru-filonov-feast','evdokia-glebova','pavel-filonov','donor',['Чьё имя стоит в строке о даре музею в 1977 году?','Who is named in the 1977 gift credit?']]
  ]},
  {id:'writers',title:['С книжной страницы','From the printed page'],rounds:[
    ['ru-bakst-nose','nikolai-gogol','leon-bakst','literary-author',['Кто написал повесть «Нос», к которой сделана эта иллюстрация?','Who wrote The Nose, the story illustrated here?']],
    ['met-436178','eugene-delacroix','william-shakespeare','artist',['Кто в 1849 году написал сцену, где Гамлет замечает фигуру за занавесом?','Who painted the 1849 scene in which Hamlet notices a figure behind the curtains?']],
    ['ru-benois-feast-plague','alexander-benois','alexander-pushkin','designer',['Кто создал пастелью эскиз декорации к «Пиру во время чумы»?','Who drew the set design for A Feast in Time of Plague in pastel?']]
  ]},
  {id:'portraits',title:['По обе стороны мольберта','On either side of the easel'],rounds:[
    ['ru-sapunov-milioti','nikolai-sapunov','nikolai-milioti','artist',['Оба писали портреты. Кто работал темперой над этим холстом?','Both painted portraits. Who used tempera on this canvas?']],
    ['ru-kustodiev-chaliapin','boris-kustodiev','feodor-chaliapin','artist',['Кто выполнил уменьшенное повторение портрета в 1922 году?','Who produced the smaller version of the portrait in 1922?']],
    ['ru-repin-october','vladimir-stasov','vasily-rozanov','depicted',['Кого музей узнаёт в толпе на картине Репина?','Who does the museum identify in the crowd in Repin’s painting?']]
  ]},
  {id:'met',title:['На бумаге в Метрополитен-музее','On paper at The Met'],rounds:[
    ['met-333812','edgar-degas','edouard-manet','artist',['Кто рисовал профиль чёрным мелом на розовой бумаге?','Who drew the profile in black chalk on pink paper?']],
    ['met-336615','eugene-delacroix','johann-wolfgang-von-goethe','artist',['Кто создал литографию по сцене из «Фауста»?','Who created the lithograph based on this scene from Faust?']],
    ['met-489364','ida-rubinstein','leon-bakst','depicted',['Кто изображён на листе 1917 года?','Who is portrayed on the sheet from 1917?']]
  ]},
  {id:'opera',title:['Опера в красках','Opera in colour'],rounds:[
    ['ru-golovin-seville','georges-bizet','alexander-golovin','composer',['Чью музыку слышит зритель в первом действии «Кармен»?','Whose music does the audience hear in Act I of Carmen?']],
    ['ru-golovin-madrid','alexander-golovin','alexander-dargomyzhsky','designer',['Кто написал маслом на фанере эскиз декорации к «Каменному гостю»?','Who painted this set design for The Stone Guest in oils on plywood?']],
    ['ru-vrubel-swan-princess','nadezhda-zabela-vrubel','mikhail-vrubel','production-context',['Кто исполнил партию Царевны-Лебеди в опере?','Who sang the Swan Princess in the opera?']]
  ]},
  {id:"gifts",title:["Дары и завещания","Gifts and bequests"],rounds:[
    ["ru-kandinsky-crinolines-glass","george-costakis","wassily-kandinsky","donor",["Кто в 1977 году подарил Третьяковской галерее «Дам в кринолинах» на стекле?","Who gave this version of Ladies in Crinolines on glass to the Tretyakov Gallery in 1977?"]],
    ["met-436532","vincent-van-gogh","adelaide-milton-de-groot","artist",["В 1967 году музей получил этот холст по завещанию. Кто написал автопортрет на обороте более раннего этюда?","The Met received this canvas by bequest in 1967. Who painted the self-portrait on the back of an earlier study?"]],
    ["met-436142","louisine-havemeyer","mary-cassatt","bequest",["Обе женщины владели этим веером. По чьему завещанию он поступил в Метрополитен-музей в 1929 году?","Both women owned this fan. Whose bequest brought it to The Met in 1929?"]]
  ]},
  {id:"sitters",title:["Модель, художник, коллекционер","Sitter, artist, collector"],rounds:[
    ["met-436126","mary-cassatt","louisine-havemeyer","depicted",["С кого Дега рисовал покупательницу в шляпной лавке?","Who posed for Degas as the customer in the milliner’s shop?"]],
    ["ru-kustodiev-somov","boris-kustodiev","konstantin-somov","artist",["Оба были художниками. Кто в 1926 году заново прописал повреждённый портрет?","Both were artists. Who reworked the damaged portrait in 1926?"]],
    ["ru-repin-nordman-1911","aa-korovin","ilya-repin","former-collection",["В 1920 году Русский музей получил этот портрет 1911 года. Из чьего собрания он поступил?","The Russian Museum received this 1911 portrait in 1920. Whose collection did it come from?"]]
  ]},
  {id:"scenery",title:["Пьеса, труппа, декорация","Play, company, set"],rounds:[
    ["ru-golovin-dining-room","moliere","alexander-golovin","literary-author",["Эту столовую художник придумал для четвёртого действия комедии. Кто написал пьесу?","This dining room was designed for Act IV of a comedy. Who wrote the play?"]],
    ["met-698632","sergei-diaghilev","leon-bakst","production-context",["Эскиз костюма датирован 1912 годом. Кто возглавлял труппу, представившую «Шехеразаду» в Париже в 1910-м?","The costume design dates to 1912. Who led the company that premiered Schéhérazade in Paris in 1910?"]],
    ["ru-korovin-berendeys","konstantin-korovin","nikolai-rimsky-korsakov","designer",["Кто придумал, как будет выглядеть посад Берендеев на сцене Большого театра в опере «Снегурочка»?","Who designed the Berendeys’ settlement for the Bolshoi Theatre’s production of the opera The Snow Maiden?"]]
  ]},
  {id:"music-in-the-studio",title:["Музыка в мастерской","Music in the studio"],rounds:[
    ["ru-repin-jairus","vasily-repin","ilya-repin","performed-during-painting",["Один брат работал над евангельской сценой. Кто в это время исполнял музыку Бетховена?","One brother was painting the Gospel scene. Who played Beethoven while he worked?"]],
    ["ru-repin-borodin","ilya-repin","alexander-borodin","artist",["Портрет написан после смерти композитора. Кто использовал фотографии и помощь натурщика?","The portrait was made after the composer’s death. Who worked from photographs and a model?"]],
    ["ru-goncharova-magus","sergei-diaghilev","natalia-goncharova","production-context",["Эскиз сохранился, а премьеры не было. Кто в 1914 году написал Стравинскому о замысле «Литургии»?","The sketch survives, but the ballet never opened. Who wrote to Stravinsky about the idea for Liturgy in 1914?"]]
  ]},
  {id:"portraits-and-studies",title:["Портреты и этюды","Portraits and studies"],rounds:[
    ["ru-repin-shevtsova","vera-repina","ilya-repin","depicted",["На портрете 1869 года модель указана под девичьей фамилией. Кто сидит в кресле?","The 1869 portrait gives the sitter’s maiden name. Who is seated in the armchair?"]],
    ["ru-bakst-gippius","leon-bakst","zinaida-gippius","artist",["Кто подклеил к рисунку полосу бумаги, чтобы подчеркнуть длину ног модели?","Who attached a strip of paper to the drawing to emphasise the length of the sitter’s legs?"]],
    ["ru-ge-st-john","aa-korovin","nikolai-ge","former-collection",["Этюд к «Тайной вечере» поступил в музей в 1920 году. Чьё собрание указано в записи Ж-4148?","This study for The Last Supper entered the museum in 1920. Whose collection does entry Ж-4148 name?"]]
  ]},
  {id:"collectors",title:["Из чьего собрания?","Whose collection?"],rounds:[
    ["ru-matisse-music","henri-matisse","sergei-shchukin","artist",["Работу купили прямо у художника. Кто написал панно «Музыка»?","The collector bought Music directly from the artist. Who painted the panel?"]],
    ["ru-renoir-jeanne-samary-full","mikhail-morozov","auguste-renoir","former-collection",["Кто купил портрет Жанны Самари в рост у галереи Бернхейм-Жен в 1902 году?","Who bought the full-length portrait of Jeanne Samary from Bernheim-Jeune in 1902?"]],
    ["ru-levitan-silence","ivan-morozov","isaac-levitan","former-collection",["«Тишина» поступила в Русский музей в 1927 году. Чьё собрание указано рядом с Государственным музейным фондом?","Silence entered the Russian Museum in 1927. Whose collection is credited beside the State Museum Fund?"]]
  ]},
  {id:"studio",title:["В мастерской Репина и Кустодиева","In the studios of Repin and Kustodiev"],rounds:[
    ["ru-repin-council","boris-kustodiev","ilya-repin","studio-assistant",["Кому как помощнику поручили левую часть полотна о заседании Государственного совета?","Which assistant was given the left side of the painting of the State Council meeting?"]],
    ["ru-kustodiev-dobuzhinsky","mstislav-dobuzhinsky","boris-kustodiev","depicted",["На горизонтальной пастели 1913 года изображён график и театральный художник. Как его зовут?","The horizontal pastel of 1913 depicts a graphic artist and stage designer. Who is he?"]],
    ["ru-kustodiev-grabar","boris-kustodiev","igor-grabar","artist",["На портрете 1916 года изображён художник и историк искусства. Кто создал пастель?","The portrait from 1916 depicts a painter and art historian. Who made the pastel?"]]
  ]},
  {id:"records",title:["Что говорит каталог","Reading the catalogue"],rounds:[
    ["ru-bonnard-paris-morning","ivan-morozov","pierre-bonnard","former-collection",["Эрмитаж учитывает «Утро в Париже» под номером 9107. Чьё собрание названо в строке за 1918 год?","The Hermitage lists Morning in Paris under number 9107. Whose collection is named in the 1918 entry?"]],
    ["ru-samokhvalov-blok","alexander-samokhvalov","alexander-blok","artist",["Сцену у костра художник знал по рассказу Маяковского. Кто написал её в 1964 году?","The artist knew the scene by the fire from Mayakovsky’s account. Who painted it in 1964?"]],
    ["ru-gauguin-month-of-mary","sergei-shchukin","paul-gauguin","former-collection",["В истории «Месяца Марии» есть опечатка. Чьё полное имя подтверждает поле «Собиратель»?","The provenance of The Month of Mary contains a typo. Whose full name does the separate collector field confirm?"]]
  ]},
  {
    "id": "winter-stage",
    "title": [
      "От «Снегурочки» до «Золотого петушка»",
      "From The Snow Maiden to The Golden Cockerel"
    ],
    "rounds": [
      [
        "ru-vasnetsov-snow-maiden",
        "alexander-ostrovsky",
        "viktor-vasnetsov",
        "literary-author",
        [
          "В Третьяковской галерее есть «Снегурочка» 1899 года. Чью пьесу играли в домашнем спектакле, вдохновившем художника?",
          "The Tretyakov Gallery holds an 1899 painting of the Snow Maiden. Who wrote the play whose private performance inspired the painter?"
        ]
      ],
      [
        "yar-roerich-yarilo",
        "nikolai-rimsky-korsakov",
        "nicholas-roerich",
        "composer",
        [
          "Теперь перед вами Ярилина долина на ярославском листе Р-5389. Кто сочинил музыку к опере «Снегурочка»?",
          "Now look at Yarilo’s Valley on sheet Р-5389 in Yaroslavl. Who composed the opera The Snow Maiden?"
        ]
      ],
      [
        "met-492554",
        "alexander-benois",
        "nikolai-rimsky-korsakov",
        "designer",
        [
          "В истории выставок Метрополитен-музея найдите городскую площадь из третьего действия «Золотого петушка». Кто нарисовал эскиз декорации?",
          "In The Met’s exhibition history, find the city square in Act III of The Golden Cockerel. Who drew the set design?"
        ]
      ]
    ]
  }
];

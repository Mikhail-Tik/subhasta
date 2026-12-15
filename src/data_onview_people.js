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
          "Врубель изобразил Гамлета и Офелию из трагедии Шекспира.",
          "Vrubel paired Hamlet and Ophelia from Shakespeare’s tragedy."
        ],
        "kind": "literary-author",
        "url": "https://rusmuseumvrm.ru/data/collections/painting/19_20/vrubel_m._a._gamlet_i_ofeliya._1884._zh-1839/index.php"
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
          "В сцене Шекспира у Делакруа Гамлет замечает фигуру за занавесом.",
          "In Delacroix’s painting of Shakespeare’s scene, Hamlet spots a figure behind the curtain."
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
      }
    ]
  }
];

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
          "Дега нарисовал профиль Мане. Волосы растрепались, когда Мане снял шляпу.",
          "Degas draws Manet in profile, his hair tousled by his hat."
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
      }
    ]
  }
];

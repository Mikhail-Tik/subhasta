#!/usr/bin/env python3
"""data/research/v53/build_register.py — writes persons_figures.json (the register is data; this file only keeps it readable).
   python3 -I data/research/v53/build_register.py"""
import json, os
E = {
 'constant-1830-2': dict(source_type='memoir', author_or_institution='Констан (Louis Constant Wairy), первый камердинер Наполеона', title='Mémoires de Constant, premier valet de chambre de l\'empereur, sur la vie privée de Napoléon, sa famille et sa cour. T. 2. Paris: Ladvocat, 1830', read_url='https://archive.org/details/mmoiresdeconst02wairuoft'),
 'constant-1830-5': dict(source_type='memoir', author_or_institution='Констан (Louis Constant Wairy), первый камердинер Наполеона', title='Mémoires de Constant, premier valet de chambre de l\'empereur, sur la vie privée de Napoléon, sa famille et sa cour. T. 5. Paris: Ladvocat, 1830', read_url='https://archive.org/details/mmoiresdeconst05wairuoft'),
 'segur-1826-1': dict(source_type='memoir', author_or_institution='Ф.-П. де Сегюр (Philippe-Paul de Ségur), генерал, состоял при императорской квартире', title='Histoire de Napoléon et de la Grande-Armée pendant l\'année 1812. T. 1. Paris: Baudouin, 1826', read_url='https://archive.org/details/histoiredenapol01sg'),
 'maze-sencier-1893': dict(source_type='academic_monograph', author_or_institution='A. Maze-Sencier', title='Les fournisseurs de Napoléon Ier et des deux impératrices, d\'après des documents inédits tirés des Archives nationales. Paris: H. Laurens, 1893', read_url='https://archive.org/details/lesfournisseursd00mazeuoft'),
 'musee-armee-chapeau': dict(source_type='museum_catalog', author_or_institution='Musée de l\'Armée (Париж)', title='Fiche objet (enseignants), département Louis XIV à Napoléon: chapeau (inv. 2809 PO) et habit (inv. 4893 DEP) de Napoléon Ier', read_url='https://www.musee-armee.fr/fileadmin/user_upload/Ressources_pedagogiques/2026/FicheObjet_Chapeau_Habit_veste.pdf'),
 'md-1846-3': dict(source_type='academic_monograph', author_or_institution='А. И. Михайловский-Данилевский', title='Император Александр I и его сподвижники в 1812, 1813, 1814, 1815 годах: Военная галерея Зимнего дворца. Т. 3. СПб., 1846', read_url='https://archive.org/details/mihajlovskijdanilevskijaiimperatorale43'),
 'md-1845-1': dict(source_type='academic_monograph', author_or_institution='А. И. Михайловский-Данилевский', title='Император Александр I и его сподвижники в 1812, 1813, 1814, 1815 годах: Военная галерея Зимнего дворца. Т. 1. СПб., 1845', read_url='https://archive.org/details/mihajlovskijdanilevskijaiimperatorale54'),
 'kutuzov-1942': dict(source_type='academic_monograph', author_or_institution='М. А. Булатов, Н. М. Коробков (сост.)', title='Кутузов в 1812 году по воспоминаниям современников. М., 1942', read_url='https://archive.org/details/kutuzovv1812godu34'),
 'bogdanovich-1859-2': dict(source_type='academic_monograph', author_or_institution='М. И. Богданович', title='История Отечественной войны 1812 года, по достоверным источникам. Т. 2. СПб., 1859', read_url='https://archive.org/details/istorijaotechestvennojvojny1812godapodo72'),
 'annual-register-1812': dict(source_type='archival_doc', author_or_institution='The Annual Register', title='The Annual Register, or a View of the History, Politics, and Literature, for the Year 1812. London, 1813', read_url='https://archive.org/details/s25id13211900'),
 'fn-chrono-1812': dict(source_type='academic_monograph', author_or_institution='Fondation Napoléon; сост. Irène Delage', title='Chronologie de la Correspondance générale de Napoléon Bonaparte, tome 12 : La campagne de Russie. 1812 (napoleon.org, septembre 2012; по изд.: Correspondance générale, t. 12, Paris, Fayard, 2012)', read_url='https://www.napoleon.org/histoire-des-2-empires/chronologies/chronologie-de-la-correspondance-generale-de-napoleon-bonaparte-tome-12-la-campagne-de-russie-1812'),
}
def s(ed, page, quote=None, flag='V', note=None):
    r = dict(edition=ed, page=page, flag=flag)
    if quote: r['quote'] = quote
    if note: r['note'] = note
    return r
U = 'unknown'
figures = [
 dict(person_id='napoleon',
  drawing=dict(basis='reconstruction', body='surtout', headgear='bicorne', coat='#2f5d3a', facing='#b3261e', collar='#b3261e', trousers='#f2f0ea', metal='gold', headgearColour=U, epaulettes=True, epaulettesColour='#c9a227', weapon='none'),
  over=dict(kind='redingote', colour='#8b8e90'), stars=1,
  hair=dict(colour='#5a4632', style='thin'), build=dict(heightCm=169, girth='stout'),
  horse=dict(coat='серая (в конюшенной описи — «gris» всех оттенков)', colour='#a9aaa6'),
  parts=[
   dict(part='coat', evidence='documented', text='В будни — мундир конных егерей гвардии: зелёный, на алой подкладке, воротник, отвороты фалд и выпушки «того же цвета»; счета портного называют «habits verts de chasseur à cheval».', sources=[s('maze-sencier-1893', '21', 'il portait le costume des chasseurs à cheval de la garde, habit vert doublé de drap écarlate, avec collet, retroussis et passe-poils de même couleur'), s('maze-sencier-1893', '24', 'Neuf habits verts, de chasseur à cheval'), s('constant-1830-2', '68', 'soit un habit de chasseur, soit un habit de grenadier, mais plus souvent le premier')]),
   dict(part='waistcoat', evidence='documented', text='Жилет и короткие штаны — всегда из белого казимира; панталон при Империи камердинер на нём не видел.', sources=[s('constant-1830-2', '92', 'Les vestes et les culottes de l\'empereur étaient toujours de casimir blanc'), s('constant-1830-2', '93', 'Jamais sous l\'empire je ne lui ai vu porter de pantalons'), s('maze-sencier-1893', '23', 'Soixante-six vestes et soixante-six culottes de casimir blanc')]),
   dict(part='headgear', evidence='documented', text='Шляпа из тонкого лёгкого кастора, без кистей, шнуров и перьев: только узкая шёлковая петлица, которая держит маленькую трёхцветную кокарду. В Музее армии хранится шляпа, которую он носил в Русском походе (инв. 2809 PO): фетр и шёлк, чёрная шёлковая петлица, кокарда — от середины белый, синий, красный.', sources=[s('constant-1830-2', '96', 'Il n\'y portait ni glands, ni torsades, ni plumes, mais simplement une ganse étroite de soie plate qui soutenait une petite cocarde tricolore'), s('musee-armee-chapeau', 'inv. 2809 PO', 'Chapeau porté par Napoléon Ier pendant la Campagne de Russie', 'S', 'карточка прочитана в пересказе страницы; цвет самой шляпы в прочитанном не назван')]),
   dict(part='overcoat', evidence='reconstruction', text='Серый редингот из лувьеского сукна он надевал в холод и дождь поверх мундира с эполетами. В Москве 4 (16) сентября редингот на нём обгорел. Что он был в нём утром 26 августа (7 сентября), источники пакета не говорят: допущение — утро было холодным, а император в лихорадке.', sources=[s('maze-sencier-1893', '23', 'L\'Empereur ne la mettait que par les temps froids ou pluvieux. Les entournures en étaient fort larges parce qu\'il gardait toujours ses épaulettes'), s('constant-1830-5', '90', 'L\'empereur eut sa redingote grise brûlée en plusieurs endroits, de même que ses cheveux'), s('constant-1830-2', '90', 'la redingote grise si fameuse, étaient des plus beaux draps de Louviers'), s('segur-1826-1', '378', 'le refroidissement de l\'atmosphère l\'a saisi ; une fièvre d\'irritation, une toux sèche')]),
   dict(part='orders', evidence='mentioned', text='На мундире — одна звезда и два креста: Почётного легиона и Железной короны; красная лента — под мундиром, по жилету.', sources=[s('constant-1830-2', '95', 'Il ne portait à ses habits qu\'un crachat et deux croix, celle de la Légion-d\'Honneur et celle de la Couronne-de-Fer')]),
   dict(part='hair', evidence='mentioned', text='Волосы каштановые, тонкие и мягкие, редкие, особенно на висках; лоб высокий и открытый; глаза голубые.', sources=[s('constant-1830-2', '52', 'il avait peu de cheveux, surtout sur les tempes ; mais ils étaient très-fins et très-doux. Il les avait châtains, et les yeux d\'un beau bleu')]),
   dict(part='build', evidence='mentioned', text='Рост — пять футов два дюйма три линии (французских; около 1,69 м); шея коротковата, грудь широкая; при Империи сильно располнел.', sources=[s('constant-1830-2', '53', 'Sa taille était de cinq pieds deux pouces trois lignes ; il avait le cou un peu court, les épaules effacées, la poitrine large… Plus tard il engraissa beaucoup')]),
   dict(part='horse', evidence='documented', text='Верховых коней для императора выбирали среди серых — всех оттенков; белых в описи конюшен нет. Несколько серых коней (Жаспе, Эпименид, Букар, Гектор) пали на обратном пути из Москвы. Какой конь был под ним у Шевардина, опись не говорит; чепрак не описан.', sources=[s('maze-sencier-1893', '92', 'L\'Empereur montait des chevaux gris, de toutes nuances… c\'est parmi les chevaux gris qu\'étaient choisis ceux que Napoléon devait monter', 'V', 'по реестру Arch. nat. O² 79'), s('maze-sencier-1893', '93–94', 'l\'Hector, gris blanc, mort au retour de Moscou, le 6 décembre 1812')]),
  ],
  postures=[
   dict(battle='borodino', frm='05:30', to='17:00', pose='standing', evidence='mentioned', text='В половине шестого утра приехал к редуту, взятому 5 сентября, и ждал рассвета; весь день оставался «на том же месте», больной; в седло сел с трудом лишь к концу дня.', sources=[s('segur-1826-1', '380', 'Il était cinq heures et demie du matin quand Napoléon arriva près de la redoute conquise le 5 septembre. Là il attendit les premières lueurs du jour'), s('segur-1826-1', '392', 'il l\'a, dit-il, trouvé à la même place, l\'air souffrant et abattu'), s('segur-1826-1', '401', 'Il monta à cheval avec effort, et se dirigea lentement sur les hauteurs de Semenowska')]),
   dict(battle='borodino', frm='17:00', to='20:00', pose='mounted', evidence='mentioned', text='К концу дня с трудом сел на коня и медленно поехал к высотам у Семёновского.', sources=[s('segur-1826-1', '401', 'Il monta à cheval avec effort, et se dirigea lentement sur les hauteurs de Semenowska')]),
  ],
  suite=[
   dict(battle='borodino', frm='05:30', to='11:00', name='офицеры при императоре', count=3, evidence='mentioned', text='На рассвете он показал солнце «своим офицерам»; кто именно стоял рядом, Сегюр не называет.', sources=[s('segur-1826-1', '380', 'L\'empereur, le montrant à ses officiers, s\'écria : « Voilà le soleil d\'Austerlitz. »')]),
   dict(battle='borodino', frm='11:00', to='17:00', name='Л.-А. Бертье', evidence='mentioned', text='Начальник главного штаба; в разгар боя побуждал Дарю просить императора двинуть гвардию.', sources=[s('segur-1826-1', '393', 'Daru, poussé par Dumas et sur-tout par Berthier, dit à voix basse à l\'empereur')]),
   dict(battle='borodino', frm='11:00', to='17:00', name='П. Дарю', evidence='mentioned', text='Министр — государственный секретарь; вполголоса сказал императору, что настал миг двинуть гвардию.', sources=[s('segur-1826-1', '393', 'Daru… dit à voix basse à l\'empereur que, de toutes parts, on s\'écriait « que l\'instant de faire donner la garde était venu. »')]),
   dict(battle='borodino', frm='11:00', to='17:00', name='М. Дюма', evidence='mentioned', text='Генерал-интендант армии; вместе с Бертье побуждал Дарю говорить с императором.', sources=[s('segur-1826-1', '393', 'Daru, poussé par Dumas et sur-tout par Berthier')]),
  ]),
 dict(person_id='kutuzov',
  drawing=dict(basis='reconstruction', body='surtout', headgear='forage-cap', coat=U, facing=U, trousers=U, metal='gold', headgearColour='#f2f0ea', epaulettes=False, weapon='none'),
  sash=dict(colour=U, worn='shoulder'), carried='nagaika',
  hair=dict(colour=U, style='short'), build=dict(girth='stout'),
  horse=dict(coat='белая', colour='#e9e7e0', bridle='snaffle'),
  parts=[
   dict(part='coat', evidence='documented', text='Сюртук без эполет: так его видели К. Ф. Толь при приезде к армии 17 (29) августа и артиллерист Н. Е. Митаревский 24 августа (5 сентября) у Бородина; «обыкновенно был он в сюртуке» (Михайловский-Данилевский). Цвет сюртука очевидцы не называют.', sources=[s('kutuzov-1942', '20', 'в сюртуке без эполет, в белой фуражке без козырька, в шарфе через плечо и с нагайкой в руке', 'S', 'по: Из записок К. Ф. Толя // Русский инвалид. 1899. № 162'), s('kutuzov-1942', '25', 'Сидел он склонивши голову, в сюртуке без эполет, в фуражке, с казачьей нагайкой через плечо', 'S', 'по: Н. Е. Митаревский. Воспоминания о войне 1812 года. М., 1871'), s('md-1846-3', '45', 'Обыкновенно был он в сюртуке, нося через плечо нагайку и портупею')]),
   dict(part='headgear', evidence='mentioned', text='Белая фуражка без козырька (Толь); Митаревский говорит просто «в фуражке».', sources=[s('kutuzov-1942', '20', 'в белой фуражке без козырька', 'S', 'по: Из записок К. Ф. Толя // Русский инвалид. 1899. № 162'), s('kutuzov-1942', '25', 'в фуражке', 'S', 'по: Н. Е. Митаревский, 1871')]),
   dict(part='sash', evidence='mentioned', text='Шарф через плечо (Толь); цвет не назван.', sources=[s('kutuzov-1942', '20', 'в шарфе через плечо', 'S', 'по: Из записок К. Ф. Толя // Русский инвалид. 1899. № 162')]),
   dict(part='other', evidence='documented', text='Казачья нагайка — в руке или через плечо: три свидетеля.', sources=[s('md-1846-3', '45', 'нося через плечо нагайку и портупею'), s('kutuzov-1942', '25', 'с казачьей нагайкой через плечо', 'S', 'по: Н. Е. Митаревский, 1871'), s('kutuzov-1942', '20', 'с нагайкой в руке', 'S', 'по: Из записок К. Ф. Толя')]),
   dict(part='horse', evidence='mentioned', text='17 (29) августа объезжал войска на белой лошади, взнузданной одним трензелем (Толь). Митаревский же замечает, что офицеры его роты никогда не видали фельдмаршала верхом.', sources=[s('kutuzov-1942', '20', 'Кутузов был на белой лошади, взнузданной одним трензелем', 'S', 'по: Из записок К. Ф. Толя // Русский инвалид. 1899. № 162'), s('kutuzov-1942', '95', 'никогда не видали его верхом на лошади', 'S', 'по: Н. Е. Митаревский, 1871, с. 157')]),
  ],
  postures=[
   dict(battle='borodino', frm='04:30', to='07:00', pose='mounted', evidence='mentioned', text='Перед зарёй 26 августа сел верхом и поехал на батарею за деревней Горками; остановясь на возвышении, обозревал поле.', sources=[s('md-1846-3', '39', 'Кутузов, не предупредив никого в своей главной квартире, сел верхом на лошадь и поехал на батарею, за деревнею Горками. Остановясь на возвышении, он обозревал… бранное поле')]),
   dict(battle='borodino', frm='07:00', to='20:00', pose='seated', evidence='reconstruction', text='Как он провёл остальные часы у Горок, источники пакета не говорят. Допущение — сидит на складном стуле, склонив голову: так его видели за два дня до того, 24 августа, между 7-й и 24-й дивизиями (Митаревский).', sources=[s('kutuzov-1942', '25', 'расположился на складных креслах… Сидел он склонивши голову', 'S', 'по: Н. Е. Митаревский, 1871; запись о 24 августа')]),
  ],
  suite=[
   dict(battle='borodino', frm='04:30', to='20:00', name='адъютанты и офицеры штаба', count=4, evidence='mentioned', text='Вскоре вокруг него собрались адъютанты, офицеры штаба и несколько генералов, начальствовавших войсками близ Горок; поимённо источник их не называет.', sources=[s('md-1846-3', '39', 'Вскоре собрались вокруг него адъютанты, офицеры его штаба и несколько генералов, начальствовавших войсками, стоявшими близ Горок')]),
  ]),
 dict(person_id='alexander-i',
  drawing=dict(basis='reconstruction', body='coatee', headgear='none', coat=U, facing=U, trousers=U, metal='gold', weapon='none'),
  build=dict(girth='average', tall=True),
  parts=[dict(part='build', evidence='mentioned', text='Высокого роста, прекрасен в юности, величествен в летах мужества. Во что он был одет в 1812 году, прочитанные источники не говорят: фигура не раскрашена.', sources=[s('md-1845-1', '23', 'Император Александр был высокого роста, прекрасен в юности, величествен в летах мужества')])]),
]
def place(name, lat, lng): return dict(place_ru=name, lat=lat, lng=lng)
persons = [
 dict(id='francis-i', name_ru='Франц I', short_ru='Франц I', name_orig='Franz I.', side='coalition', rank_ru='император австрийский',
  realm=dict(title='император австрийский', realm='Австрийская империя', seat=place('Вена', 48.2082, 16.3738)),
  role_ru='Император Австрии, союзник Наполеона по договору 14 марта 1812 г. В мае приехал к нему в Дрезден, где Наполеон принимал императора и императрицу австрийских, короля прусского и государей Рейнского союза.',
  role_sources=[s('annual-register-1812', '232', 'At Dresden, Napoleon had an interview with the emperor and empress of Austria, the king of Prussia'), s('annual-register-1812', '326*', 'Treaty of Alliance of the 14th of March, between their Majesties the Emperor and King, and the Emperor of Austria')],
  stops=[dict(from_ns='1812-05-18', **place('Дрезден', 51.0504, 13.7373), what_ru='приезжает к Наполеону в Дрезден (съезд союзников 16–29 мая)', sources=[s('fn-chrono-1812', '18 mai', 'L\'Empereur d\'Autriche François Ier rejoint Napoléon à Dresde', 'S')])]),
 dict(id='frederick-william-iii', name_ru='Фридрих Вильгельм III', short_ru='Фридрих Вильгельм III', name_orig='Friedrich Wilhelm III.', side='coalition', rank_ru='король прусский',
  realm=dict(title='король прусский', realm='Королевство Пруссия', seat=place('Берлин', 52.52, 13.405)),
  role_ru='Король Пруссии. Союзный договор с Наполеоном подписан 24 февраля 1812 г. и ратифицирован в Берлине 5 марта. В мае был у Наполеона в Дрездене.',
  role_sources=[s('annual-register-1812', '*325', 'Treaty of Alliance concluded the 24th February, between his Majesty the King of Prussia and his Majesty the Emperor of the French… and ratified at Berlin the 5th of March, 1812'), s('annual-register-1812', '232', 'At Dresden, Napoleon had an interview with the emperor and empress of Austria, the king of Prussia')],
  stops=[]),
 dict(id='charles-xiii', name_ru='Карл XIII', short_ru='Карл XIII', name_orig='Karl XIII', side='civil', rank_ru='король шведский',
  realm=dict(title='король шведский', realm='Королевство Швеция', seat=place('Стокгольм', 59.3293, 18.0686)),
  role_ru='Король Швеции. Узнав от наследного принца о желании Александра I лично с ним познакомиться, тотчас согласился на свидание, которое состоялось в Або в августе 1812 г.',
  role_sources=[s('bogdanovich-1859-2', '27', 'Король шведский, получив о том сведение от самого принца, тотчас согласился на предложение нашего Государя')],
  stops=[]),
 dict(id='karl-johan', name_ru='Карл Юхан (Жан-Батист Бернадот)', short_ru='Карл Юхан', name_orig='Karl Johan (Jean-Baptiste Bernadotte)', side='civil', rank_ru='наследный принц шведский',
  realm=dict(title='наследный принц шведский', realm='Королевство Швеция', seat=place('Стокгольм', 59.3293, 18.0686)),
  role_ru='Наследный принц Швеции, в прошлом маршал Франции. 15 (27) августа 1812 г. прибыл на фрегате в Або на свидание с Александром I; 18 (30) августа там подписана конвенция о русском вспомогательном корпусе для Швеции.',
  role_sources=[s('bogdanovich-1859-2', '28', '15-го (27-го) августа, прибыл туда на фрегате… наследный принц шведский')],
  stops=[dict(from_ns='1812-08-27', to_ns='1812-08-30', **place('Або', 60.4518, 22.2666), what_ru='свидание с Александром I; 18 (30) августа подписана конвенция', sources=[s('bogdanovich-1859-2', '28', '15-го (27-го) августа, прибыл туда на фрегате… наследный принц шведский… 18-го (30-го) августа, уполномоченные обеих Держав… подписали конвенцию')])]),
 dict(id='mahmud-ii', name_ru='Махмуд II', short_ru='Махмуд II', name_orig='Mahmud II', side='civil', rank_ru='султан Османской империи',
  realm=dict(title='султан', realm='Османская империя', seat=place('Константинополь', 41.0082, 28.9784)),
  role_ru='Султан. Мир с Россией подписан в Бухаресте 16 (28) мая 1812 г.; султан сперва отказывал в ратификации и дал её 14 июля (н. ст.).',
  role_sources=[s('annual-register-1812', '245', 'Some difficulties however occurred in procuring the sultan\'s ratification of the treaty… At length, however, on the 14th of July, the representations and persuasions of the English and Austrian ministers prevailed'), s('fn-chrono-1812', '28 mai', 'Paix signée à Bucarest entre la Russie et la Sublime Porte', 'S')],
  stops=[dict(from_ns='1812-07-14', **place('Константинополь', 41.0082, 28.9784), what_ru='ратифицирует Бухарестский мир с Россией', sources=[s('annual-register-1812', '245', 'although the French ambassador Andreossi had not yet arrived at Constantinople… At length, however, on the 14th of July… the Porte')])]),
 dict(id='prince-regent', name_ru='Георг, принц-регент', short_ru='принц-регент Георг', name_orig='George, Prince Regent', side='civil', rank_ru='принц-регент Соединённого королевства',
  realm=dict(title='принц-регент', realm='Соединённое королевство Великобритании и Ирландии', seat=place('Лондон', 51.5074, -0.1278)),
  role_ru='Принц-регент Соединённого королевства. 4 августа 1812 г. подписал ратификацию мирного договора со Швецией.',
  role_sources=[s('annual-register-1812', '*325', 'the ratifications, signed by the prince regent on the 4th of August, and by his Swedish majesty on the 17th of August')],
  stops=[]),
 dict(id='madison', name_ru='Джеймс Мэдисон', short_ru='Дж. Мэдисон', name_orig='James Madison', side='civil', rank_ru='президент Соединённых Штатов',
  realm=dict(title='президент', realm='Соединённые Штаты Америки', seat=place('Вашингтон', 38.8951, -77.0364)),
  role_ru='Президент Соединённых Штатов. 1 июня 1812 г. направил обеим палатам Конгресса послание с перечнем враждебных действий Великобритании; 18 июня Конгресс проголосовал за войну с ней.',
  role_sources=[s('annual-register-1812', '152', 'On the 1st of June Mr. Madison sent a message to the two houses of Congress'), s('fn-chrono-1812', '18 juin', 'Le Congrès des États-Unis vote l\'entrée en guerre contre l\'Angleterre', 'S')],
  stops=[dict(from_ns='1812-06-01', **place('Вашингтон', 38.8951, -77.0364), what_ru='послание Конгрессу о враждебных действиях Великобритании', sources=[s('annual-register-1812', '152', 'On the 1st of June Mr. Madison sent a message to the two houses of Congress')])]),
]
realms = [
 dict(person_id='napoleon', title='император французов', realm='Французская империя', seat=place('Париж', 48.8566, 2.3522), sources=[s('maze-sencier-1893', '21', 'Napoléon était le plus souvent en tenue militaire')]),
 dict(person_id='alexander-i', title='император всероссийский', realm='Российская империя', seat=place('Санкт-Петербург', 59.9386, 30.3141), sources=[s('md-1845-1', '23', 'Император Александр был высокого роста')]),
]
extra_stops = [
 dict(person_id='alexander-i', stops=[dict(from_ns='1812-08-24', to_ns='1812-08-30', **place('Або', 60.4518, 22.2666), what_ru='свидание с наследным принцем шведским; 18 (30) августа — конвенция', sources=[s('bogdanovich-1859-2', '27', 'Государь, прибыв в сей город 12-го (24-го) августа'), s('annual-register-1812', '256', 'on the 27th of August had an interview with the crown prince of Sweden at Abo')])]),
]
reg = dict(asof='2026-12-07', what='Облик правителей и полководцев 1812 г. и остановки государей: каждая деталь — с изданием, страницей, отметкой V/S и меткой достоверности.',
 rules='Страницы — печатные, прочитаны по текстовому слою скана (archive.org); V — прочитано по изданию; S — по позднему изданию-сборнику или по пересказу страницы музея. Цвет рисунка даётся только там, где его называет источник; иначе unknown (штриховка). Цитаты на русском даны в современной орфографии.',
 editions=E, figures=figures, persons=persons, realms=realms, extra_stops=extra_stops,
 not_found=[
  'Наполеон: цвет шляпы (в прочитанной карточке музея не назван), чепрак и имя коня у Шевардина; был ли он в рединготе утром 26 августа (7 сентября).',
  'Кутузов: цвет сюртука, фуражки (кроме «белой» у Толя) и шарфа; где и как он был у Горок после начала боя; имена бывших при нём.',
  'Александр I: одежда в 1812 г.; Багратион, Барклай-де-Толли, Мюрат, Ней, Даву, Богарне, Понятовский, Раевский, Ермолов, Платов, Милорадович — описаний облика с изданием и страницей в доступных отсюда собраниях не прочитано (фигуры нейтральные).',
  'Государи: где были 7 сентября 1812 г. Франц I, Фридрих Вильгельм III, Карл XIII, принц-регент и Мэдисон — записей нет; медальон стоит у столицы с пометкой.',
  'Записки Толя и Митаревского прочитаны по сборнику 1942 г.; первые издания (Русский инвалид, 1899, № 162; М., 1871) не найдены.',
 ],
 discrepancies=[
  'Наполеон, воротник егерского мундира: у Маз-Сансье (с. 21) «collet, retroussis et passe-poils de même couleur» читается как алый, по подкладке; сохранившийся мундир (Музей армии, инв. 4893 DEP) в прочитанном описан только как «изначально зелёный». Рисуем алый воротник по тексту; нужна сверка с карточкой музея.',
  'Кутузов верхом: Толь видит его 17 (29) августа на белой лошади, Михайловский-Данилевский — верхом перед зарёй 26 августа; Митаревский: «никогда не видали его верхом».',
  'Рост Наполеона: 5 футов 2 дюйма 3 линии у Констана — французские меры (≈ 1,69 м), не английские.',
 ])
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'persons_figures.json'), 'w', encoding='utf-8') as f:
    json.dump(reg, f, ensure_ascii=False, indent=1); f.write('\n')
print('figures', len(figures), 'persons', len(persons))

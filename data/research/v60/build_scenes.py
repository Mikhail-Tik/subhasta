#!/usr/bin/env python3
"""data/research/v60/build_scenes.py — writes scenes_1812.json: scenes after paintings (the owner's decision of 8 December 2026).

    python3 -I data/research/v60/build_scenes.py

The register is data; this file only keeps it readable. A scene is a painting or a print of the time, in an open collection,
set up again on the measured ground: where the artist stood (a reconstruction, said so), the groups of men, horses and smoke as
the sheet draws them, the people of the package where the artist's own words name them, and «что верно, а что — нет»: each
claim of the picture weighed against the package's records (`pkg`: a battle's phase, unit or feature, a fire record) or an
edition read for this register (`ed`, with its page). Pages are the printed ones, read on the scans' text layer.

Places on the ground are metres east and north of an anchor (a feature of the battle, or a point of a town's street); the
engine turns them into the ground's own frame. Groups:
  foot      men on foot: n, pose (fire | ready | swing | stand | walk | carry | climb | kneel), facing (degrees from north),
            spread (m), plate (a uniform of the package, its colours; none — uncoloured), hat
  horse     riders: n, gait (charge | rear | stand | fall), facing, spread, plate, coat (#rrggbb of the horse where the sheet
            shows it, else none — uncoloured), person (a package id), plume (true where the sheet draws one)
  fallen    men and horses lying: n men, horses
  gun       a field gun: facing
  smoke     clouds: n, size (m), height (m), spread (m)
  debris    beams and roof iron lying in the street: n, spread
  civil     townspeople: n, kind (man | woman | child), facing
"""
import json, os

E = {
 'faber-1895': dict(source_type='memoir', author_or_institution='Х. В. фон Фабер дю Фор (Christian Wilhelm von Faber du Faur), офицер вюртембергской артиллерии в 3-м корпусе Нея',
   title='Campagne de Russie 1812 d\'après le journal illustré d\'un témoin oculaire. Paris: E. Flammarion, 1895 (листы «Blätter aus meinem Portefeuille, im Laufe des Feldzugs 1812 in Russland an Ort und Stelle gezeichnet», Штутгарт, 1831–1843, и пояснения к ним)',
   read_url='https://archive.org/details/bub_gb_3-YAAAAAMAAJ', lang='fr'),
 'segur-1826-1': dict(source_type='memoir', author_or_institution='Ф.-П. де Сегюр (Philippe-Paul de Ségur), генерал, состоял при императорской квартире',
   title='Histoire de Napoléon et de la Grande-Armée pendant l\'année 1812. T. 1. Paris: Baudouin, 1826', read_url='https://archive.org/details/histoiredenapol01sg', lang='fr'),
 'segur-1826-2': dict(source_type='memoir', author_or_institution='Ф.-П. де Сегюр (Philippe-Paul de Ségur), генерал, состоял при императорской квартире',
   title='Histoire de Napoléon et de la Grande-Armée pendant l\'année 1812. T. 2. Paris: Baudouin, 1826 (кн. VIII, гл. VIII)', read_url='https://archive.org/details/histoiredenapo02sg', lang='fr'),
 'napoleon-josephine-1833-1': dict(source_type='memoir', author_or_institution='Наполеон I',
   title='Lettres de Napoléon à Joséphine pendant la première campagne d\'Italie, le Consulat et l\'Empire. T. 1. Paris: Firmin Didot frères, 1833', read_url='https://archive.org/details/lettresdenapol01napo', lang='fr'),
 'loc-2017648284': dict(source_type='museum_catalog', author_or_institution='Library of Congress, Prints and Photographs Division',
   title='Napoléon reçoit la reine de Prusse à Tilsitt 6 Juillet 1807 — каталожная запись (LC-DIG-pga-05874)', read_url='https://www.loc.gov/pictures/item/2017648284/', lang='en'),
 'tableaux-1804': dict(source_type='archival_doc', author_or_institution='К. Фоше, С. Шамфор, П.-Л. Женгене, Ф.-К. Пажес (текст); Ж.-Л. Приёр (рисунки)',
   title='Collection complète des tableaux historiques de la Révolution française. T. 1. Paris: Auber, 1804 (экземпляр Getty Research Institute)',
   read_url='https://archive.org/details/gri_33125012239030', lang='fr'),
}
SHEETS = [
 dict(id='faber-1812-09-07-semenovskoye', title='На поле Бородинского сражения перед Семёновским, 7 сентября 1812 г.',
   titleOriginal='Sur le champ de bataille de la Moskowa devant Séménowskoï, le 7 septembre 1812 (Blätter…, лист LIV)',
   creator='Христиан Вильгельм фон Фабер дю Фор (1780–1857)', date='рисунок с натуры, 1812; литография 1831–1843; это воспроизведение — 1895',
   shot='Лист очевидца: Фабер дю Фор рисовал в походе, в корпусе Нея. Монохромное воспроизведение 1895 г., цвета подлинника не видны.',
   institution='Internet Archive: скан Google Books (библиотека-владелец в карточке не названа)', callNumber='archive.org: bub_gb_3-YAAAAAMAAJ, лист между с. 156 и 157',
   itemUrl='https://archive.org/details/bub_gb_3-YAAAAAMAAJ', rights='Public Domain Mark 1.0', rightsShort='Общественное достояние (Public Domain Mark 1.0)', rightsUrl='https://creativecommons.org/publicdomain/mark/1.0/',
   file='faber-1812-09-07-semenovskoye.jpg', flag='V'),
 dict(id='faber-1812-09-24-moscou', title='Москва, 24 сентября 1812 г.', titleOriginal='Moscou, le 24 septembre 1812 (Blätter…, лист LXIV)',
   creator='Христиан Вильгельм фон Фабер дю Фор (1780–1857)', date='рисунок с натуры, 1812; литография 1831–1843; это воспроизведение — 1895',
   shot='Лист очевидца: улица выгоревшей Москвы через четыре дня после того, как пожар утих. Монохромное воспроизведение 1895 г.',
   institution='Internet Archive: скан Google Books (библиотека-владелец в карточке не названа)', callNumber='archive.org: bub_gb_3-YAAAAAMAAJ, лист между с. 190 и 191',
   itemUrl='https://archive.org/details/bub_gb_3-YAAAAAMAAJ', rights='Public Domain Mark 1.0', rightsShort='Общественное достояние (Public Domain Mark 1.0)', rightsUrl='https://creativecommons.org/publicdomain/mark/1.0/',
   file='faber-1812-09-24-moscou.jpg', flag='V'),
 dict(id='prieur-berthault-bastille', title='Взятие Бастилии, 14 июля 1789 г.', titleOriginal='Prise de la Bastille, le 14 juillet 1789 (Tableaux historiques, № 16)',
   creator='Жан-Луи Приёр (Jean-Louis Prieur, 1759–1795), рисунок; Пьер-Габриэль Берто (Pierre-Gabriel Berthault, 1748–1819), офорт', date='рисунок около 1789–1792; офорт; издание 1804',
   shot='Офорт по рисунку Приёра из «Исторических картин Французской революции». Приёр жил в Париже в 1789 г.; был ли он у Бастилии 14 июля, издание не говорит.',
   institution='Getty Research Institute (скан на Internet Archive)', callNumber='GRI 9927083330001551, т. 1, № 16; archive.org: gri_33125012239030, лист n161',
   itemUrl='https://archive.org/details/gri_33125012239030', rights='Not in copyright (карточка Internet Archive: NOT_IN_COPYRIGHT)', rightsShort='Общественное достояние: вне авторского права (Not in copyright)', rightsUrl='https://archive.org/details/gri_33125012239030',
   file='prieur-berthault-1789-07-14-bastille.jpg', flag='V'),
 dict(id='loc-pga-05874-tilsit', title='Наполеон принимает королеву Пруссии в Тильзите, 6 июля 1807 г.', titleOriginal='Napoléon reçoit la reine de Prusse à Tilsitt 6 Juillet 1807',
   creator='Адриен-Шарль Дануа (Adrien Charles Danois, род. 1797), гравюра; рисунок Сандоза — по картине Исторической галереи Версаля', date='1838–1841',
   shot='Гравюра 1838–1841 гг. по картине из Версаля: через тридцать лет после события, не свидетельство очевидца.',
   institution='Library of Congress, Prints and Photographs Division (Popular Graphic Arts)', callNumber='PGA - Danois--Napoleon reçoit ... (B size); LC-DIG-pga-05874',
   itemUrl='https://www.loc.gov/pictures/item/2017648284/', rights='No known restrictions on publication.', rightsShort='Без известных ограничений на публикацию (Library of Congress)', rightsUrl='https://www.loc.gov/rr/print/res/rights.html',
   file='loc-pga-05874-tilsit.jpg', flag='V'),
]
def ed(e, page, quote=None, flag='V', where=None): return dict(ed=e, flag=flag, **({'where': where} if where else {'page': page}), **({'quote': quote} if quote else {}))
def pkg(ref): return dict(pkg=ref)
SCENES = [
 dict(id='borodino-semenovskoye', sheet='faber-1812-09-07-semenovskoye', ground='borodino', date='1812-09-07', time='12:00',
  title='Мюрат в редуте у Семёновского', lead='Около полудня. Русские кирасиры гонят короля Неаполитанского; он спасается в редуте, который держат вюртембержцы, и их огонь отбивает атаку.',
  place=dict(name='Багратионовы флеши, южный люнет', lat=55.505975, lng=35.825935),
  anchor=dict(feature='fleche-south', placed='Точка южного люнета по рис. 90 разбора 2023 г. (±80 м). Какой из редутов «справа» у художника — допущение: южный, если смотреть с французской стороны.'),
  artist=dict(e=9, n=31, eye=1.7, bearing=192, tilt=-1, fov=52, placed='В северном конце люнета, лицом на юг: так кавалерия входит в кадр слева, а пехота у бруствера стреляет справа налево, как на листе. Точка художника — реконструкция по композиции.'),
  orbit=dict(dist=46, pitch=18),
  groups=[
   dict(kind='horse', n=1, at=[5, 12], facing=96, gait='rear', coat='#e8e4da', person='murat', plume=True, note='Всадник в центре — Мюрат: так его называет пояснение Фабера дю Фора к листу; белый конь и султан — как на листе.'),
   dict(kind='foot', n=8, at=[-3, 15], spread=[4, 9], facing=82, pose='fire', hat='shako', note='Вюртембергская пехота 25-й дивизии у бруствера стреляет по кирасирам. Мундиры не раскрашены: цвет их формы наши источники не описывают.'),
   dict(kind='foot', n=4, at=[-6, 5], spread=[3, 5], facing=70, pose='ready', hat='shako'),
   dict(kind='foot', n=3, at=[-10, 13], spread=[3, 2], facing=88, pose='fire', hat='shako', lift=2.0, note='Стрелки на гребне бруствера — как на листе.'),
   dict(kind='horse', n=7, at=[22, 6], spread=[9, 12], facing=262, gait='charge', plate='ru-cuirassier-his-majesty', note='Русские кирасиры атакуют из горжи люнета. Цвета — по форме Кирасирского Его Величества полка, как образец: у южной флеши по росписи сражения — 2-я кирасирская дивизия Дуки.'),
   dict(kind='horse', n=2, at=[16, 18], spread=[4, 3], facing=250, gait='fall', plate='ru-cuirassier-his-majesty'),
   dict(kind='foot', n=1, at=[11, 25], facing=110, pose='swing', hat='shako', note='Пехотинец на переднем плане замахивается ружьём на всадников — как слева на листе.'),
   dict(kind='fallen', n=5, horses=2, at=[6, 22], spread=[10, 5]),
   dict(kind='smoke', n=14, at=[2, -18], spread=[40, 20], size=14, height=9),
   dict(kind='smoke', n=6, at=[-2, 15], spread=[6, 9], size=4, height=2.4),
  ],
  people=[
   dict(id='murat', role='в кадре', text='Король Неаполитанский — всадник в центре листа: его называет пояснение художника.', refs=[ed('faber-1895', '157', 'Murat, poursuivi par des cuirassiers ennemis, se réfugia… dans la redoute conquise')]),
   dict(id='ney', role='его войска', text='Вюртембергская 25-я дивизия Маршана — из 3-го корпуса Нея.', refs=[pkg('battle:borodino/unit:fr-3-corps')]),
   dict(id='napoleon', role='командует', text='Наполеон весь день у Шевардинского редута — в двух с половиной километрах к юго-западу.', refs=[pkg('battle:borodino/hq:Наполеон')]),
   dict(id='kutuzov', role='командует', text='Кутузов — на высоте у Горок, за центром русской позиции.', refs=[pkg('battle:borodino/hq:Кутузов')]),
  ],
  claims=[
   dict(verdict='follows', evidence='documented', text='Редуты «перед развалинами Семёновского»: деревню разобрали на укрепления ещё до боя — так и в описании поля.', refs=[ed('faber-1895', '157', 'devant les ruines de Séménowskoï'), pkg('battle:borodino/feature:semenovskoye')]),
   dict(verdict='follows', evidence='documented', text='Около полудня флеши остаются за французами: по разным источникам — между 10 часами и полуднем.', refs=[ed('faber-1895', '157', 'Enfin, vers midi, elles étaient restées au pouvoir du vainqueur'), pkg('battle:borodino/phase:09:00'), pkg('battle:borodino/phase:10:00')]),
   dict(verdict='follows', evidence='mentioned', text='Русские кирасиры у южной флеши — это контратака 2-й бригады 2-й кирасирской дивизии Дуки.', refs=[pkg('battle:borodino/unit:ru-2-cuir-div')]),
   dict(verdict='follows', evidence='mentioned', text='С Мюратом — конница Брюйера и Нансути: так и в росписи сражения.', refs=[ed('faber-1895', '158', 'à la tête de la cavalerie de Bruyère et de Nansouty'), pkg('battle:borodino/unit:fr-murat-cav')]),
   dict(verdict='differs', evidence='documented', text='Эпизод с Мюратом в редуте описывают два очевидца, но по-разному: у Сегюра там «нерешительные солдаты», у Фабера дю Фора — стойкие вюртембержцы, и он прямо спорит с Сегюром.', refs=[ed('segur-1826-1', '383', 'il n\'y trouva que des soldats incertains'), ed('faber-1895', '157', 'il n\'y trouva point des soldats incertains, comme Ségur le dit faussement')]),
   dict(verdict='artist', evidence='mentioned', text='Что редут взяла именно 25-я (вюртембергская) дивизия, пишет только Фабер дю Фор: роспись сражения называет дивизии Разу, Ледрю и Маршана вместе.', refs=[ed('faber-1895', '157', 'par les restes de la 25e division (Wurtembergeois)'), pkg('battle:borodino/unit:fr-3-corps')]),
   dict(verdict='ours', evidence='reconstruction', text='Точка художника, число фигур и их места — по композиции листа: сам лист не говорит, откуда смотрел художник.', refs=[ed('faber-1895', '156–157 (лист между страницами)'), pkg('battle:borodino/feature:fleche-south')]),
  ]),
 dict(id='moscow-after-fire', sheet='faber-1812-09-24-moscou', ground='moscow', date='1812-09-24', time='11:00', groundDate='1812-09-18', groundTime='12:00',
  title='Москва после пожара', lead='Улица выгоревшего города. Жители ищут следы своих домов, солдаты роются в развалинах: каменные стены стоят без крыш.',
  place=dict(name='Ильинка, Китай-город', lat=55.755714, lng=37.625433),
  anchor=dict(street='ilyinka', placed='Художник не называет улицу. Ставим сцену на Ильинке в Китай-городе — здесь огонь начался первым (Биржа, вечер 14 сентября). Место — реконструкция.'),
  artist=dict(e=0, n=0, eye=1.7, bearing=None, tilt=1, fov=54, placed='Посреди улицы, вдоль неё — как на листе, где улица уходит вглубь. Реконструкция.'),
  orbit=dict(dist=38, pitch=16),
  groups=[
   dict(kind='civil', n=5, at=[-3, 11], spread=[3, 2], facing=170, mix=['man', 'woman', 'woman', 'child', 'man'], note='Семья жителей посреди улицы — как на листе; одежда — по альбому Аткинсона и Уокера, как образец, а не портрет этих людей.'),
   dict(kind='foot', n=3, at=[4, 7], spread=[2, 2], facing=260, pose='carry', hat='shako', plate='fr-fusilier', note='Солдаты с добычей у развалин — как справа на листе. Цвета — по форме фузилёра линейной пехоты, как образец.'),
   dict(kind='foot', n=1, at=[5.5, 10], facing=250, pose='climb', hat='shako', plate='fr-fusilier', lift=1.2),
   dict(kind='debris', n=9, at=[2, 13], spread=[6, 8]),
   dict(kind='smoke', n=5, at=[0, 120], spread=[60, 50], size=10, height=14),
  ],
  people=[
   dict(id='napoleon', role='в Москве', text='Наполеон в эти дни — в Кремле: вернулся туда 6 (18) сентября, когда огонь стих.', refs=[pkg('fire:moscow-fire-rain-18')]),
  ],
  claims=[
   dict(verdict='follows', evidence='mentioned', text='У художника огонь бушует до 19 сентября, а 20-го «катастрофа завершена». По документам пожар шёл с вечера 2 (14) по 8 (20) сентября.', refs=[ed('faber-1895', '192', 'la flamme continua ses ravages jusqu\'au 19; le 20, la catastrophe de Moscou était complète'), pkg('fire:moscow-fire-tally')]),
   dict(verdict='follows', evidence='mentioned', text='«Больше двух третей зданий» в пепле — так же считают и документы; историк Богданович пишет о трёх четвертях домов.', refs=[ed('faber-1895', '192', 'Plus des deux tiers de ses édifices n\'étaient plus qu\'un monceau de décombres'), pkg('fire:moscow-fire-tally'), pkg('fire:moscow-tally-three-quarters')]),
   dict(verdict='follows', evidence='reconstruction', text='Каменные дома стоят без крыш, деревянные сгорели дотла — так выгорает и Москва нашей реконструкции (дома — по описям фасадов 1809 г.).', refs=[ed('faber-1895', '193', 'des rues couvertes des débris des murs écroulés, des toits de fer abattus')]),
   dict(verdict='follows', evidence='documented', text='Солдаты с добычей и жители среди развалин — это видели два очевидца: сам художник и Сегюр, который пишет о толпах солдат с награбленным и о горожанах, укрывшихся у солдатских костров.', refs=[ed('faber-1895', '193', 'une foule de malheureux habitants… et des bandes de nos guerriers le parcourir en tous sens'), ed('segur-1826-2', '59–60', 'on rencontrait des nuées de soldats traînant leur butin… Quelques uns des Moscovites, hommes ou femmes… On les vit se réfugier, avec les débris de leurs biens, auprès de nos feux')]),
   dict(verdict='ours', evidence='reconstruction', text='Лист датирован 24 сентября, а наша Москва идёт по часам только до 18 сентября: сцена стоит в этот последний час, когда огонь уже прошёл Китай-город.', refs=[pkg('fire:moscow-fire-first-14')]),
  ]),
 dict(id='bastille-1789', sheet='prieur-berthault-bastille', ground='paris', date='1789-07-14', time='16:00',
  title='Взятие Бастилии', lead='Толпа и гвардейцы с пушкой у ворот; люди на крышах рубят цепи моста; дым горящих возов с соломой застилает башни.',
  place=dict(name='Бастилия, Париж', lat=48.8532, lng=2.3692),
  anchor=dict(point=[48.8532, 2.3692], placed='Справочная точка крепости (±100 м): точное место даст план Парижа.'),
  artist=dict(e=-120, n=-55, eye=2.2, bearing=62, tilt=4, fov=50, placed='Из внешнего двора к западу от крепости, лицом к башням; ворота — справа. Реконструкция по композиции.'),
  orbit=dict(dist=90, pitch=20),
  groups=[
   dict(kind='civil', n=60, at=[-70, -38], spread=[30, 14], facing=62, mix=['man'], note='Толпа с пиками и ружьями — как на листе.'),
   dict(kind='foot', n=10, at=[-62, -30], spread=[8, 5], facing=62, pose='ready', hat='bearskin', note='Гвардейцы в медвежьих шапках — «отряд гренадеров» текста.'),
   dict(kind='gun', n=1, at=[-66, -40], facing=62),
   dict(kind='foot', n=3, at=[-84, -6], spread=[3, 2], facing=150, pose='swing', hat='none', lift=7.5, note='Люди на крыше рубят — по тексту, двое «с кордегардии» перебили цепи моста топорами.'),
   dict(kind='smoke', n=12, at=[-10, -5], spread=[30, 20], size=16, height=16),
  ],
  people=[],
  claims=[
   dict(verdict='follows', evidence='mentioned', text='Дым у стен — от возов с горящей соломой, которые подкатили к крепости, чтобы скрыть манёвры: так в тексте того же издания.', refs=[ed('tableaux-1804', '62', 'Des voitures chargées de paille brûlée au pied des remparts, élevent un nuage de fumée')]),
   dict(verdict='follows', evidence='mentioned', text='Гренадеры и горожане с пушками — «отряд гренадеров и отряд горожан… за ними пушки».', refs=[ed('tableaux-1804', '62', 'un détachement de grenadiers, et une troupe de bourgeois… suivis de canons')]),
   dict(verdict='follows', evidence='mentioned', text='Люди на крыше: двое с кордегардии перебили топорами цепи подъёмного моста.', refs=[ed('tableaux-1804', '62', 'Deux hommes intrépides montant sur le corps-de-garde… en brisent les ferrures et les verroux à coups de hache')]),
   dict(verdict='artist', evidence='mentioned', text='Гравюра и рассказ под ней вышли в одном издании 1804 г.: подтверждений этих подробностей из другого источника нет, кроме этого текста.', refs=[ed('tableaux-1804', '62')]),
  ]),
 dict(id='tilsit-1807', sheet='loc-pga-05874-tilsit', ground=None, date='1807-07-06', time=None,
  title='Наполеон и королева Луиза в Тильзите', lead='Наполеон принимает королеву Пруссии; рядом Александр I и Фридрих Вильгельм III. Мир будет подписан через день.',
  place=dict(name='Тильзит', lat=55.0833, lng=21.8833),
  people=[
   dict(id='napoleon', role='в кадре', text='Наполеон встречает королеву — так подписана сама гравюра.', refs=[ed('loc-2017648284', None, 'Print shows Napoleon meeting Louise, Queen of Prussia, in Tilsit, 6 July 1807', where='описание (Summary)')]),
   dict(id='alexander-i', role='в кадре', text='Александр I — на листе по описанию собрания; в эти дни он в Тильзите и обедает у Наполеона.', refs=[ed('loc-2017648284', None, 'also shown are Frederick William III, King of Prussia, Alexander I, Emperor of Russia', where='описание (Summary)'), ed('napoleon-josephine-1833-1', '344–345', 'Il dîne, ainsi que le roi de Prusse, tous les jours chez moi.')]),
   dict(id='frederick-william-iii', role='в кадре', text='Фридрих Вильгельм III — на листе рядом с королевой; в эти дни он в Тильзите.', refs=[ed('loc-2017648284', None, 'also shown are Frederick William III, King of Prussia', where='описание (Summary)'), ed('napoleon-josephine-1833-1', '344–345', 'Il dîne, ainsi que le roi de Prusse, tous les jours chez moi.')]),
  ],
  claims=[
   dict(verdict='follows', evidence='mentioned', text='Тильзитский мир подписан 25 июня (7 июля) 1807 г. — на следующий день после сцены гравюры.', refs=[pkg('chronicle:frame-tilsit-3')]),
   dict(verdict='follows', evidence='documented', text='Королева Луиза в самом деле обедала у Наполеона 6 июля 1807 г. Он писал Жозефине, что королева просила уступок для мужа, а он был любезен, но от своей политики не отступил.', refs=[ed('napoleon-josephine-1833-1', '346', 'La belle reine de Prusse doit venir dîner avec moi aujourd\'hui.'), ed('napoleon-josephine-1833-1', '348–349', 'la reine de Prusse a dîné hier avec moi. J\'ai eu à me défendre de ce qu\'elle voulait m\'obliger à faire encore quelques concessions à son mari ; mais j\'ai été galant, et me suis tenu à ma politique.')]),
   dict(verdict='artist', evidence='documented', text='Сама гравюра сделана в 1838–1841 гг. по картине Николя Госса из Исторической галереи Версаля: расстановка фигур и жесты — взгляд через три десятилетия, а не рисунок очевидца.', refs=[ed('loc-2017648284', None, 'Printed at top left: Galrie. Histque. de Versailles. … Illus. may be from: Galeries historiques de Versailles, Paris : Ch. Gavard, 1838-1841. Related names: Gosse, Nicolas Louis François, 1787-1878 (artist)', where='примечания и связанные имена (Notes, Related names)')]),
  ]),
]
reg = dict(asof='2026-12-08', what='Сцены по картинам (решение автора проекта 8 декабря 2026 г.): лист эпохи, место на земле, группы как на листе, люди пакета, разбор «что верно, а что — нет».',
  rules='Изображения — только общественное достояние из открытых собраний (Internet Archive — сканы Getty Research Institute и Google Books с отметкой общественного достояния; Library of Congress — «No known restrictions on publication»); файл ≤ 300 КБ. Российские музейные собрания не используются (CLAUDE.md §9). Страницы — печатные, по текстовому слою скана.',
  editions=E, sheets=SHEETS, scenes=SCENES,
  not_found=[
   'Москва в огне: открытого листа очевидца с самим пожаром не найдено. Альбом Альбрехта Адама «Voyage pittoresque et militaire…» (1828) есть на Internet Archive в копии из российского собрания без отметки прав — не взят; взят лист Фабера дю Фора «Moscou, le 24 septembre 1812» (город после пожара).',
   'Полотна Шола, Уэля и Тевенена (Музей Карнавале, Paris Musées, CC0) и собрания Rijksmuseum, The Met, NGA, Art Institute of Chicago, Brown (Anne S. K. Brown) отсюда недоступны: прокси закрывает их адреса. Взята гравюра Берто по рисунку Приёра из скана Getty.',
   'Коронация 1804 г.: открытое изображение (гравюра Бассе, LOC) не датировано в карточке — не взято; Тильзит — гравюра 1838–1841 гг. по версальской картине, только «Открыть картину» (земли нет).',
  ])
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scenes_1812.json'), 'w', encoding='utf-8') as f:
    json.dump(reg, f, ensure_ascii=False, indent=1); f.write('\n')
print('sheets', len(SHEETS), 'scenes', len(SCENES))

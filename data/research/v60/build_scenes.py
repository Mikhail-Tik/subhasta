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
 'loc-2003670733': dict(source_type='museum_catalog', author_or_institution='Library of Congress, Prints and Photographs Division',
   title='Napoleon donnant l\'ordre avant la Bataille d\'Austerlitz (2 décembre 1805) — каталожная запись (LC-DIG-pga-08757)', read_url='https://www.loc.gov/pictures/item/2003670733/', lang='en'),
 'loc-2017648284': dict(source_type='museum_catalog', author_or_institution='Library of Congress, Prints and Photographs Division',
   title='Napoléon reçoit la reine de Prusse à Tilsitt 6 Juillet 1807 — каталожная запись (LC-DIG-pga-05874)', read_url='https://www.loc.gov/pictures/item/2017648284/', lang='en'),
 'brossais-1789-plan': dict(source_type='archival_doc', author_or_institution='Brossais Du Perray',
   title='Remarques historiques, et anecdotes sur le château de la Bastille, avec le plan. Paris: Le Clere, 1789 (экземпляр Newberry Library, копия Internet Archive)',
   read_url='https://archive.org/details/case_frc_15446', lang='fr'),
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
 dict(id='faber-1812-08-16-smolensk', title='Перед Смоленском, 16 августа 1812 г.', titleOriginal='Devant Smolensk, le 16 août 1812 (Blätter…, лист XXXI)',
   creator='Христиан Вильгельм фон Фабер дю Фор (1780–1857)', date='рисунок с натуры, 1812; литография 1831–1843; это воспроизведение — 1895',
   shot='Лист очевидца: Фабер дю Фор был с вюртембержцами на левом крыле корпуса Нея. Монохромное воспроизведение 1895 г., цвета подлинника не видны.',
   institution='Internet Archive: скан Google Books (библиотека-владелец в карточке не названа)', callNumber='archive.org: bub_gb_3-YAAAAAMAAJ, лист перед с. 83 (n139)',
   itemUrl='https://archive.org/details/bub_gb_3-YAAAAAMAAJ', rights='Public Domain Mark 1.0', rightsShort='Общественное достояние (Public Domain Mark 1.0)', rightsUrl='https://creativecommons.org/publicdomain/mark/1.0/',
   file='faber-1812-08-16-smolensk.jpg', flag='V'),
 dict(id='faber-1812-11-28-berezina', title='Переправа через Березину, 28 ноября 1812 г.', titleOriginal='Passage de la Bérésina, le 28 novembre 1812 (Blätter…, лист LXXXIX)',
   creator='Христиан Вильгельм фон Фабер дю Фор (1780–1857)', date='рисунок с натуры, 1812; литография 1831–1843; это воспроизведение — 1895',
   shot='Лист участника похода: давка у моста на левом берегу в последний день переправы. Монохромное воспроизведение 1895 г.',
   institution='Internet Archive: скан Google Books (библиотека-владелец в карточке не названа)', callNumber='archive.org: bub_gb_3-YAAAAAMAAJ, лист перед с. 281 (n336)',
   itemUrl='https://archive.org/details/bub_gb_3-YAAAAAMAAJ', rights='Public Domain Mark 1.0', rightsShort='Общественное достояние (Public Domain Mark 1.0)', rightsUrl='https://creativecommons.org/publicdomain/mark/1.0/',
   file='faber-1812-11-28-berezina.jpg', flag='V'),
 dict(id='prieur-berthault-bastille', title='Взятие Бастилии, 14 июля 1789 г.', titleOriginal='Prise de la Bastille, le 14 juillet 1789 (Tableaux historiques, № 16)',
   creator='Жан-Луи Приёр (Jean-Louis Prieur, 1759–1795), рисунок; Пьер-Габриэль Берто (Pierre-Gabriel Berthault, 1748–1819), офорт', date='рисунок около 1789–1792; офорт; издание 1804',
   shot='Офорт по рисунку Приёра из «Исторических картин Французской революции». Приёр жил в Париже в 1789 г.; был ли он у Бастилии 14 июля, издание не говорит.',
   institution='Getty Research Institute (скан на Internet Archive)', callNumber='GRI 9927083330001551, т. 1, № 16; archive.org: gri_33125012239030, лист n161',
   itemUrl='https://archive.org/details/gri_33125012239030', rights='Not in copyright (карточка Internet Archive: NOT_IN_COPYRIGHT)', rightsShort='Общественное достояние: вне авторского права (Not in copyright)', rightsUrl='https://archive.org/details/gri_33125012239030',
   file='prieur-berthault-1789-07-14-bastille.jpg', flag='V'),
 dict(id='loc-pga-08757-austerlitz', title='Наполеон отдаёт приказ перед Аустерлицким сражением, 2 декабря 1805 г.', titleOriginal='Napoléon donnant l\'ordre avant la Bataille d\'Austerlitz (2 décembre 1805)',
   creator='Самюэль Шоле (Samuel Cholet), гравюра; рисунок Сандоза — по картине Карла Верне (1758–1836) из Исторической галереи Версаля', date='1838–1841',
   shot='Гравюра 1838–1841 гг. по картине Карла Верне: через три десятилетия после события, не свидетельство очевидца.',
   institution='Library of Congress, Prints and Photographs Division (Popular Graphic Arts)', callNumber='PGA - Cholet (S.)--Napoleon donnant ... (B size); LC-DIG-pga-08757',
   itemUrl='https://www.loc.gov/pictures/item/2003670733/', rights='No known restrictions on publication.', rightsShort='Без известных ограничений на публикацию (Library of Congress)', rightsUrl='https://www.loc.gov/rr/print/res/rights.html',
   file='loc-pga-08757-austerlitz.jpg', flag='V'),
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
 dict(id='smolensk-1812-08-16', sheet='faber-1812-08-16-smolensk', ground='smolensk', date='1812-08-16', time='11:00',
  title='Перед Смоленском', lead='Утро 16 августа. Великая армия обкладывает город; с холмов видны купола собора, а вдали, в тучах пыли, к Смоленску спешат армии Барклая и Багратиона.',
  place=dict(name='Перед Смоленском, у Чернушек', lat=54.781794, lng=32.02509),
  anchor=dict(feature='chernushki', placed='У деревни Чернушки к западу от города (±300 м): на левом крыле, где стоял корпус Нея. Где именно сидел художник, лист не говорит — место выбрано по его тексту: собор над лесистыми холмами справа, Днепр и холмы правого берега впереди.'),
  artist=dict(e=0, n=0, eye=1.7, bearing=50, tilt=1, fov=54, placed='Лицом на северо-восток, к городу: так стены и собор оказываются справа, у горизонта, как на листе. Реконструкция по композиции и тексту.'),
  frame=dict(horizon=0.635, hfov=62, how='Горизонт — по головам пеших офицеров и дальних колонн (0,635 высоты листа). Линий, сходящихся в точку, на листе нет: угол обзора 62° — допущение по кадру листа.'),
  orbit=dict(dist=55, pitch=14, at=[14, 10]),
  groups=[
   dict(kind='horse', n=1, at=[16, 8], facing=152, gait='stand', coat='#e8e4da', note='Всадник на белом коне со свитой — как на листе; кто он, художник не пишет.'),
   dict(kind='horse', n=5, at=[23, 5], spread=[5, 3], facing=152, gait='stand'),
   dict(kind='foot', n=8, at=[8, 15], spread=[5, 2], facing=110, pose='stand', hat='shako', note='Офицеры вюртембергской 25-й дивизии смотрят на проезжающих. Мундиры не раскрашены: цвет их формы наши источники не описывают.'),
   dict(kind='foot', n=3, at=[1, 16], spread=[2, 1.5], facing=150, pose='kneel', hat='shako', note='Солдаты отдыхают у повозки под деревьями — как слева на листе.'),
   dict(kind='foot', n=36, at=[150, 72], spread=[60, 1.5], angle=152, facing=62, pose='stand', hat='shako', note='Пехота в линиях на равнине — «обложение» города с левого берега.'),
   dict(kind='foot', n=28, at=[205, 40], spread=[50, 1.5], angle=152, facing=62, pose='stand', hat='shako'),
   dict(kind='smoke', n=5, at=[1100, 1050], spread=[220, 120], size=70, height=28, note='Пыль над колоннами русских армий на холмах правого берега.'),
  ],
  people=[
   dict(id='ney', role='его корпус', text='Левое крыло у города — 3-й корпус Нея; вюртембергская 25-я дивизия — на самом краю, к Днепру.', refs=[ed('faber-1895', '84', 'l\'aile gauche était formée par le 3e corps sous les ordres de Ney')]),
   dict(id='murat', role='правое крыло', text='Колонны Мюрата и Понятовского упирались правым крылом в Днепр.', refs=[ed('faber-1895', '84', 'Les colonnes de Murat et de Poniatowski s\'appuyaient à droite au Borysthène')]),
   dict(id='barclay', role='его армия подходит', text='Колонны на дальних холмах — армия Барклая, спешащая к городу.', refs=[ed('faber-1895', '85', 'C\'étaient Barklay et Bagration avec leurs troupes')]),
   dict(id='bagration', role='его армия подходит', text='Вместе с Барклаем к Смоленску идёт и армия Багратиона.', refs=[ed('faber-1895', '85', 'C\'étaient Barklay et Bagration avec leurs troupes')]),
   dict(id='raevsky', role='держит город', text='Город в этот день обороняет 7-й корпус Раевского.', refs=[pkg('chronicle:smolensk'), pkg('battle:smolensk/hq:Н. Н. Раевский')]),
   dict(id='napoleon', role='у корпуса Нея', text='Утром Наполеон приезжал к корпусу Нея.', refs=[pkg('battle:smolensk/hq:Наполеон')]),
  ],
  claims=[
   dict(verdict='follows', evidence='documented', text='16 августа до полудня Великая армия подошла к Смоленску и стала обкладывать его с левого берега: справа Мюрат и Понятовский, в центре Даву, слева корпус Нея.', refs=[ed('faber-1895', '84', 'La grande armée… s\'approcha de la ville le 16 août avant midi sur la rive gauche, et commença à l\'investir de ce côté'), pkg('chronicle:smolensk')]),
   dict(verdict='follows', evidence='mentioned', text='Тёмные колонны в тучах пыли на дальних холмах — армии Барклая и Багратиона, спешившие на выручку городу: так пишет художник; оба командующих — в росписи сражения.', refs=[ed('faber-1895', '85', 'On apercevait de longues colonnes noires soulevant au loin des tourbillons de poussière… C\'étaient Barklay et Bagration avec leurs troupes'), pkg('chronicle:smolensk')]),
   dict(verdict='artist', evidence='mentioned', text='С позиции вюртембержцев за лесистыми холмами были видны только купола собора, часть Днепра и холмы правого берега — так художник описывает свой вид.', refs=[ed('faber-1895', '84', 'c\'étaient les coupoles de la cathédrale de la vieille ville, une partie du Borysthène, et la suite de collines situées à l\'opposite')]),
   dict(verdict='ours', evidence='reconstruction', text='Кто этот всадник на белом коне со свитой, Фабер дю Фор не пишет, и мы его не называем; по записи ставки утром у корпуса Нея был Наполеон.', refs=[pkg('battle:smolensk/hq:Наполеон')]),
   dict(verdict='follows', evidence='documented', text='Итог по документам: в ночь на 6 (18) августа русские оставили город, но замысел Наполеона дать здесь генеральное сражение был сорван.', refs=[pkg('chronicle:smolensk')]),
  ]),
 dict(id='borodino-semenovskoye', sheet='faber-1812-09-07-semenovskoye', ground='borodino', date='1812-09-07', time='12:00',
  title='Мюрат в редуте у Семёновского', lead='Около полудня. Русские кирасиры гонят короля Неаполитанского; он спасается в редуте, который держат вюртембержцы, и их огонь отбивает атаку.',
  place=dict(name='Багратионовы флеши, южный люнет', lat=55.505975, lng=35.825935),
  anchor=dict(feature='fleche-south', placed='Точка южного люнета по рис. 90 разбора 2023 г. (±80 м). Какой из редутов «справа» у художника — допущение: южный, если смотреть с французской стороны.'),
  frame=dict(horizon=0.62, hfov=60, how='Горизонт — по гребню бруствера и головам стрелков за ним (0,62 высоты листа). Сходящихся линий нет: угол обзора 60° — допущение по кадру листа.'),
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
  artist=dict(e=0, n=0, eye=1.7, bearing=None, turn=22.6, tilt=1, fov=54, placed='Посреди улицы. Линии карнизов и окон правого дома сходятся в одну точку слева от середины листа: туда уходит улица, а художник смотрит на 23° правее её оси, на развалины. Реконструкция.'),
  frame=dict(horizon=0.556, hfov=60, how='Горизонт и направление улицы — по точке схода карнизов и рядов окон правого дома (0,556 высоты, 0,14 ширины листа); угол обзора 60° — допущение: второй точки схода на листе нет.'),
  orbit=dict(dist=38, pitch=16),
  groups=[
   dict(kind='civil', n=5, at=[-3, 11], spread=[3, 2], facing=170, mix=['man', 'woman', 'woman', 'child', 'man'], dress='russian', note='Семья жителей посреди улицы — как на листе; одежда — по альбому Аткинсона и Уокера, как образец, а не портрет этих людей.'),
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
 dict(id='berezina-1812-11-28', sheet='faber-1812-11-28-berezina', ground=None, date='1812-11-28', time=None,
  title='Переправа через Березину', lead='Последний день переправы у Студёнки. Мост для повозок рухнул, к единственному уцелевшему рвётся толпа; с высот по ней бьют русские пушки.',
  place=dict(name='Березина у Студёнки', lat=54.32, lng=28.35),   # the chronicle's point of the battle (chronicle:berezina)
  people=[
   dict(id='wittgenstein', role='его войска', text='На левом берегу на мосты с рассвета наступает Витгенштейн.', refs=[ed('faber-1895', '282', 'sur la gauche, Wittgenstein enfilant la route de Borisow')]),
   dict(id='chichagov', role='его войска', text='На правом берегу к мостам идёт армия Чичагова.', refs=[ed('faber-1895', '282', 'sur la droite, Tschitschagow… marchaient contre les entrées des ponts')]),
   dict(id='ney', role='на правом берегу', text='Удино, Ней и Домбровский отбрасывают Чичагова к Стахову.', refs=[ed('faber-1895', '282', 'Oudinot, Ney et Dombrowski… refoulèrent Tschitschagow sur Stachowa')]),
   dict(id='napoleon', role='на правом берегу', text='Императорская квартира перешла реку накануне и стоит у Занивок.', refs=[ed('faber-1895', '277', 'Déjà s\'y étaient rassemblés tout le quartier général impérial')]),
   dict(id='kutuzov', role='командует', text='Главными силами русской армии командует Кутузов.', refs=[pkg('chronicle:berezina')]),
  ],
  claims=[
   dict(verdict='follows', evidence='documented', text='28 ноября с рассвета к мостам наступали с двух сторон: Витгенштейн по левому берегу, Чичагов по правому — так у художника и в хронике сражения.', refs=[ed('faber-1895', '282', 'le 28, dès la pointe du jour, le canon annonça par son tonnerre sur les deux rives que, sur la gauche, Wittgenstein… et, sur la droite, Tschitschagow… marchaient contre les entrées des ponts'), pkg('chronicle:berezina')]),
   dict(verdict='follows', evidence='mentioned', text='Мост для повозок рухнул под тяжестью толпы, и все кинулись к единственному уцелевшему: давка на листе — об этом.', refs=[ed('faber-1895', '282', 'celui de gauche, destiné pour les voitures, finit par rompre pour la troisième fois sous le poids de la masse')]),
   dict(verdict='follows', evidence='mentioned', text='Русские пушки били по толпе у мостов и по самому мосту; лишь ночью корпус Виктора пробился на правый берег.', refs=[ed('faber-1895', '282–283', 'diriger le feu meurtrier de son artillerie… sur ce groupe épais d\'hommes sans défense… et même sur le pont')]),
   dict(verdict='follows', evidence='mentioned', text='Утром 29 ноября, в половине девятого, мосты подожгли: кто не успел перейти ночью, остался на левом берегу.', refs=[ed('faber-1895', '283', 'à huit heures et demie le feu fut mis aux ponts')]),
   dict(verdict='artist', evidence='mentioned', text='Сам Фабер дю Фор перешёл Березину накануне, 27 ноября, и ночевал на правом берегу, у Занивок, где стояла и императорская квартира.', refs=[ed('faber-1895', '277', 'nous nous retirâmes vers le hameau de Zaniwki… Déjà s\'y étaient rassemblés tout le quartier général impérial')]),
   dict(verdict='follows', evidence='documented', text='Итог по документам: окружить и разбить французскую армию не удалось, но она понесла большие потери.', refs=[pkg('chronicle:berezina')]),
  ]),
 dict(id='bastille-1789', sheet='prieur-berthault-bastille', ground='bastille', date='1789-07-14', time='16:00',
  title='Взятие Бастилии', lead='Внешний двор крепости в разгар осады. Толпа и гренадеры катят пушку к воротам, на крышах рубят цепи моста, дым застилает башни.',
  place=dict(name='Бастилия, Париж', lat=48.853803, lng=2.368637),   # the castle's point of the battle (battle:bastille/feature:bastille)
  anchor=dict(ground_anchor='first-bridge', placed='Сцена стоит у первого подъёмного моста — по плану Бастилии 1789 г. (Brossais Du Perray), положенному на план Парижа 1705 г.: ±70 м вместе со всей привязкой плана, ±1,3 м внутри замка.'),
  artist=dict(e=-33.4, n=10.9, eye=1.7, bearing=82.2, placed='Точка художника найдена по самому листу: пять башен и ворота у первого моста видны на гравюре под теми углами, какие дают их места на плане 1789 г., только из одной точки — во внешнем дворе, в 35 м к западу от моста, лицом на восток-северо-восток. Расхождение — до 12 пикселей из 1240 (меньше градуса).'),
  frame=dict(horizon=0.66, hfov=64.6, marks=[dict(anchor='tower-1', x=107), dict(anchor='tower-2', x=250), dict(anchor='tower-3', x=422), dict(anchor='tower-4', x=665), dict(anchor='tower-5', x=862), dict(anchor='first-bridge', x=1095)], how='Горизонт — по головам дальней толпы у ворот (0,66 высоты листа); угол обзора — 64,6° по горизонтали, из той же засечки по башням и воротам. Головы ближней толпы у гравёра ниже горизонта: фигуры он рисует свободнее, чем здания.'),
  orbit=dict(dist=66, pitch=30, at=[-6, 6], bearing=84),
  groups=[
   dict(kind='civil', n=64, at=[-19, 12], spread=[17, 6], angle=172, facing=105, mix=['man'], pose='walk', arms=['pike', 'musket', 'pike', 'none', 'axe', 'pike', 'musket'], note='Толпа во внешнем дворе — горожане с пиками, ружьями и топорами, в треуголках, круглых шляпах и без шляп, как на листе.'),
   dict(kind='foot', n=10, at=[-15, 11], spread=[3.5, 2], angle=172, facing=112, pose='walk', hat='bearskin', note='Гренадеры в высоких медвежьих шапках идут с толпой — «отряд гренадеров» текста под гравюрой.'),
   dict(kind='gun', n=1, at=[-22, 10.5], facing=325, note='Пушку катят по двору; дуло у гравёра смотрит влево, не на мост.'),
   dict(kind='civil', n=6, at=[-24, 8], spread=[3, 1.5], facing=105, mix=['man'], pose='push', note='Горожане налегают на колёса и лафет.'),
   dict(kind='civil', n=30, at=[42, -22], spread=[10, 5], facing=20, mix=['man'], arms=['pike', 'musket', 'none'], note='Дальняя толпа во дворе коменданта — за воротами, как в глубине листа.'),
   dict(kind='smoke', n=10, at=[48, -4], spread=[16, 8], size=14, height=10, note='Дым у стен — от возов с горящей соломой, по тексту под гравюрой.'),
   dict(kind='smoke', n=8, at=[70, 30], spread=[25, 20], size=20, height=30),
  ],
  people=[],
  claims=[
   dict(verdict='follows', evidence='documented', text='Башни и ворота стоят на листе там, где их ставит план 1789 г.: четыре башни фасада к Парижу, угловая справа и ворота у первого моста сходятся с планом из одной точки во внешнем дворе — с точностью до градуса.', refs=[ed('brossais-1789-plan', '7', 'La façade du Chateau en dehors présente 4 tours vers Paris, & 4 vers le Faux-Bourg', flag='S'), pkg('battle:bastille/feature:bastille')]),
   dict(verdict='follows', evidence='mentioned', text='Дым у стен есть в обоих рассказах: в тексте под гравюрой горят возы с соломой, у Броссе дю Перре (1789) — подожжённый навоз. Дым скрывал, что делают осаждающие.', refs=[ed('tableaux-1804', '62', 'Des voitures chargées de paille brûlée au pied des remparts, élevent un nuage de fumée'), pkg('battle:bastille/phase:15:30')]),
   dict(verdict='follows', evidence='mentioned', text='Гренадеры, горожане и пушки: французские гвардейцы с горожанами выступили к Бастилии около двух часов дня с тремя пушками, по дороге к ним подошли ещё пять.', refs=[ed('tableaux-1804', '62', 'un détachement de grenadiers, et une troupe de bourgeois… suivis de canons'), pkg('battle:bastille/phase:14:00')]),
   dict(verdict='differs', evidence='mentioned', text='На листе пушку ещё катят в толпе, дулом в сторону. По рассказу 1789 г. её поставили против подъёмного моста, чтобы перебить цепи.', refs=[pkg('battle:bastille/phase:15:30')]),
   dict(verdict='artist', evidence='mentioned', text='Двое на крыше рубят цепи моста — так только в тексте под самой гравюрой, в том же издании 1804 г.: других подтверждений в наших источниках нет.', refs=[ed('tableaux-1804', '62', 'Deux hommes intrépides montant sur le corps-de-garde… en brisent les ferrures et les verroux à coups de hache')]),
   dict(verdict='ours', evidence='reconstruction', text='Башни на листе выше наших: с точки художника их зубцы поднимаются примерно на 35 м над двором. Высоты башен текст 1789 г. не даёт; у нас — 24 м, допущение.', refs=[ed('brossais-1789-plan', '4', 'élevés à la hauteur des tours', flag='S')]),
   dict(verdict='differs', evidence='mentioned', text='По тексту 1789 г. сухой ров обнесён наружной стеной в 60 футов от его дна — из двора она закрыла бы низ башен, так стоит и наша Бастилия. На гравюре этой стены нет: башни встают прямо за низкими домами двора.', refs=[ed('brossais-1789-plan', '19', flag='S')]),
   dict(verdict='ours', evidence='reconstruction', text='Низких домов двора и кордегардии, с крыши которой рубили цепи, в нашей сцене нет: их места с плана 1705 г. не прочитаны. Поэтому и двое с топорами на крыше не поставлены.', refs=[pkg('battle:bastille/feature:bastille')]),
   dict(verdict='ours', evidence='reconstruction', text='Час лист не называет. Осада шла с двух часов дня два с половиной часа — сцена поставлена на четыре часа, в её разгар.', refs=[pkg('battle:bastille/phase:14:00'), pkg('battle:bastille/phase:17:00')]),
  ]),
 dict(id='austerlitz-1805', sheet='loc-pga-08757-austerlitz', ground=None, date='1805-12-02', time=None,
  title='Утро Аустерлица', lead='Наполеон верхом отдаёт приказы маршалам. В тумане русские и австрийцы сходят с Праценских высот ему навстречу.',
  place=dict(name='Праценские высоты', lat=49.128, lng=16.762),   # the chronicle's point (chronicle:frame-austerlitz-1)
  people=[
   dict(id='napoleon', role='в кадре', text='В центре листа — Наполеон на белом коне, так подписана сама гравюра.', refs=[ed('loc-2003670733', None, 'Print shows Napoleon I, on horseback, giving orders to his officers', where='описание (Summary)')]),
   dict(id='alexander-i', role='с союзной армией', text='Александр I — при союзной армии.', refs=[pkg('chronicle:frame-austerlitz-1')]),
   dict(id='kutuzov', role='с союзной армией', text='Кутузов — при союзной армии.', refs=[pkg('chronicle:frame-austerlitz-1')]),
   dict(id='miloradovich', role='с союзной армией', text='Милорадович — при союзной армии.', refs=[pkg('chronicle:frame-austerlitz-1')]),
  ],
  claims=[
   dict(verdict='follows', evidence='documented', text='Сражение началось на рассвете 20 ноября (2 декабря) 1805 г., в тумане: союзники сходили с Праценских высот навстречу Наполеону.', refs=[pkg('chronicle:frame-austerlitz-1')]),
   dict(verdict='follows', evidence='documented', text='К вечеру союзники были разбиты, а 14 (26) декабря Австрия подписала Пресбургский мир.', refs=[pkg('chronicle:frame-austerlitz-2')]),
   dict(verdict='differs', evidence='documented', text='Подпись гравюры говорит «перед сражением», а описание собрания — «во время сражения»: сама сцена часа не называет.', refs=[ed('loc-2003670733', None, 'Napoleon donnant l\'ordre avant la Bataille d\'Austerlitz… Print shows Napoleon I, on horseback, giving orders to his officers, also on horseback, during the battle of Austerlitz', where='заглавие и описание (Title, Summary)')]),
   dict(verdict='artist', evidence='documented', text='Гравюра сделана в 1838–1841 гг. по картине Карла Верне из Исторической галереи Версаля: кто и где стоит вокруг императора — взгляд художника, а не запись очевидца.', refs=[ed('loc-2003670733', None, 'Printed at top left: Galrie. histque. de Versailles. … Illus. may be from: Galeries historiques de Versailles, Paris : Ch. Gavard, 1838-1841. Related names: Vernet, Carle, 1758-1836 (artist)', where='примечания и связанные имена (Notes, Related names)')]),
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
   'Свидание на плоту в Тильзите 13 (25) июня 1807 г.: гравюра Суинтона и Фэя из Harper\'s Monthly, 1853 (LOC 2003663708) — «Rights status not evaluated», не взята.',
   'Вступление союзников в Париж 19 (31) марта 1814 г.: французский лист «L\'entrée d\'une partie des alliés à Paris» (LOC 2013646583, [1814?]) — карикатура, цифрового файла в собрании нет; не взят.',
   'Ключевые сцены лиц (data/research/v60/key_scenes.md, агент данных, ветка chrono/synchrony-world): сцены по картинам есть для Смоленска, Бородина, Москвы, Березины, Аустерлица и Тильзита; для Фридланда, Эрфурта, Або, Калиша, Лейпцига, Парижа 1814 г. и Вены листов пока нет: поиск по LOC дал для Лейпцига только открытку начала XX в., для Парижа — карикатуру без файла; остальные ещё не искались.',
  ])
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scenes_1812.json'), 'w', encoding='utf-8') as f:
    json.dump(reg, f, ensure_ascii=False, indent=1); f.write('\n')
print('sheets', len(SHEETS), 'scenes', len(SCENES))

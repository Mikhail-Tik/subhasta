#!/usr/bin/env python3
"""The shared kit of recorded sounds (lane V): cuts single strikes and beds out of microphone recordings that are in the public
domain or CC0, and writes docs/audio/foley/ (strikes.mp3, beds.mp3, foley.json, LICENSE.txt) and data/research/rights/sounds.json.

    python3 chrono/tools/foley.py <folder with the recordings>          (numpy, scipy, soundfile, ffmpeg)

Nothing here is computed as a sound: every clip is a recording, cut, filtered or slowed. What is cut
from what stands in KIT, and the page of every recording, with its rights as they stand there, in SOURCES."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt, stft, istft

SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'docs', 'audio', 'foley')
PD, CC0 = 'https://creativecommons.org/publicdomain/mark/1.0/', 'https://creativecommons.org/publicdomain/zero/1.0/'
USC = 'звуковой архив USC (Sunset Editorial, Red Library), оцифровка Крейга Смита (Craig Smith)'
NASA = 'НАСА, звукозаписывающая служба Космического центра имени Джонсона (Хьюстон)'
# local name: (archive.org item, file on it, who recorded it, rights link on the item's page, what it is)
SOW = 'Ээро Юли-Ваккури и Йессе Сипола (Ore.e Refineries), кузница Сиполы под Турку, 2017', PD
SOURCES = {
    'sow/58_forge_1-coal-burning_8bar.wav': ('sow-blacksmith-ed1', 'forge/58_forge_1-coal-burning_8bar.wav', *SOW, 'уголь горит в кузнечном горне'),
    'sow/60_forge_coal-burning-fan-close_4bar.wav': ('sow-blacksmith-ed1', 'forge/60_forge_coal-burning-fan-close_4bar.wav', *SOW, 'уголь горит в кузнечном горне под дутьём, вблизи'),
    'sow/55_forge_1-adding-coal_1bar.wav': ('sow-blacksmith-ed1', 'forge/55_forge_1-adding-coal_1bar.wav', *SOW, 'в горн подсыпают уголь'),
    'kamin2.x': ('aporee_51595_58876', None, 'Hoerma, Нойфен, 2020', PD, 'камин: треск'),
    'fire945.flac': ('aporee_60408_69386', None, 'Piotrek Zyla, 1 декабря 2022', PD, 'камин вблизи'),
    'roar.flac': ('SSE_Library_FIRE', 'FIREBurn_Fire burning with rumble; without crackle_CS_USC.flac', USC, CC0, 'ровный гул огня'),
    'mattress.src': ('aporee_64564_74510', 'pumper.mp3', 'maciej janasik, Барселона, 14 июня 2024', PD, 'насосом надувают матрас'),
    'tools_stone.flac': ('Red_Library_Tools', 'R26-21-Metal Hand Tools on Stone.flac', USC, CC0, 'железный инструмент по камню'),
    'metalstone.wav': ('SSE_Library_METAL', 'METLCrsh_Heavy metal objets crashing on stone floor;_CS_USC.flac', USC, CC0, 'тяжёлый металл на каменном полу'),
    'miscmetal.wav': ('SSE_Library_METAL', 'METLImpt_Misc metal hitting metal; good tone; bad_CS_USC.flac', USC, CC0, 'металл о металл'),
    'slide.flac': ('SSE_Library_METAL', 'METLFric_Sliding metal scrapes_CS_USC.flac', USC, CC0, 'металл скользит'),
    'sortcups.src': ('aporee_66902_77410', 'cupsror.mp3', 'maciej janasik, Познань, 21 января 2025', PD, 'на кухне разбирают кружки'),
    'crunch.flac': ('Red_Library_Foley_Props_4', 'R04-38-Crackling and Crunching.flac', USC, CC0, 'хруст'),
    'pour1.flac': ('Red_Library_Water_2', 'R29-25-Pouring Water into Bottles.flac', USC, CC0, 'воду льют в бутыли'),
    'glasslab.flac': ('aporee_70353_82019', None, 'collettivocromocinque, мастерская стекла Элизы Бонифачо, Куорнье', PD, 'работа в мастерской стекла'),
    'glassbreak.flac': ('SSE_Library_GLASS', 'GLASCrsh_Small glass breaks_CS_USC.flac', USC, CC0, 'мелкое стекло бьётся и сыплется'),
    'airhiss.flac': ('SSE_Library_WATER', 'WATRStm_Steam or air hissing_CS_USC.flac', USC, CC0, 'шипение пара или воздуха'),
    'sn_alaska.src': ('aporee_70982_82777', 'STE07820260219224727.flac', 'isaiahbowenkarlyn, водохранилище Кабин-Крик, Аляска, 18 февраля 2026', PD, 'шаги по снегу на льду'),
    'cloth2.flac': ('Red_Library_Foley_Props_3', 'R26-10-Shaking Heavy Cloth.flac', USC, CC0, 'встряхивают тяжёлую ткань'),
    'musket.flac': ('SSE_Library_GUNS', 'GUNAntq_Musket shots_CS_USC.flac', USC, CC0, 'выстрелы из мушкета'),
    'flint.flac': ('SSE_Library_GUNS', 'GUNAntq_Flintlock fire_CS_USC.flac', USC, CC0, 'выстрел из кремнёвого ружья'),
    'wi_blizz.src': ('aporee_59354_68115', 'blizzardplane.flac', 'alas23/sala, Грибеляй, Литва, 4 марта 2023', PD, 'метель'),
    'br1.flac': ('Red_Library_Voices_Men_1', 'R15-52-Man Breathing In and Out.flac', USC, CC0, 'мужчина вдыхает и выдыхает'),
    'u_tub.flac': ('Red_Library_Water_2', 'R27-11-Water Splash Into and Out of Tub..flac', USC, CC0, 'человека окунают в чан и поднимают из воды'),
    'u_heavy.flac': ('Red_Library_Water_2', 'R27-12-Heavy Splashing in Water.flac', USC, CC0, 'сильный плеск в воде'),
    'u_pourtub.flac': ('Red_Library_Water_2', 'R27-10-Water Pours into Tub.flac', USC, CC0, 'воду льют в чан'),
    'u_outbreath.flac': ('Red_Library_Voices_Men_1', 'R15-33-Man Out of Breath.flac', USC, CC0, 'мужчина запыхался'),
    'u_wbreath.flac': ('Red_Library_Voices_Women', 'R15-55-Woman Breathing.flac', USC, CC0, 'женщина дышит'),
    'fi_marley.src': ('aporee_40321_46050', 'marleylagoonfire.mp3', 'Jeremy Hegge, Роял-парк, Новый Южный Уэльс, 26 мая 2018', PD, 'небольшой костёр под деревьями'),
    'fi_dusk.src': ('aporee_51228_58465', '20201004RolleyLakePark.mp3', 'speltier, Роллей-Лейк, Канада, 3 октября 2020', PD, 'костёр в сумерках'),
    'fi_lit.src': ('aporee_43670_49721', 'smallfireplace.wav', 'alas23/sala, Литва, 12 апреля 2019', PD, 'маленький костёр, вокруг птицы'),
    'lap_lake.src': ('aporee_55366_63266', '20220105LacdeButgenbachPCMD100Wide.wav', 'Flavien Gillié, озеро Бютгенбах, 5 января 2022', PD, 'мелкая волна у берега озера'),
    'lap_vltava.src': ('aporee_56670_64826', '15371423Vlatavalandingstageedit.mp3', 'Peter Cusack, Прага, 7 апреля 2022', PD, 'рябь Влтавы у причала'),
    'sow/16_lokomo-a-100kg_1-red-glow4_4bar.wav': ('sow-blacksmith-ed1', 'anvil/16_lokomo-a-100kg_1-red-glow4_4bar.wav', *SOW, 'молот по раскалённому железу на наковальне, красный жар'),
    'sow/17_lokomo-a-100kg_1-yellow-glow4_4bar.wav': ('sow-blacksmith-ed1', 'anvil/17_lokomo-a-100kg_1-yellow-glow4_4bar.wav', *SOW, 'молот по раскалённому железу на наковальне, жёлтый жар'),
    'sow/18_lokomo-a-100kg_1-white-glow4_4bar.wav': ('sow-blacksmith-ed1', 'anvil/18_lokomo-a-100kg_1-white-glow4_4bar.wav', *SOW, 'молот по раскалённому железу на наковальне, белый жар'),
    'sow/110_steel_hot-to-water_4bar.wav': ('sow-blacksmith-ed1', 'misc/steel/110_steel_hot-to-water_4bar.wav', *SOW, 'раскалённое железо опускают в воду'),
    'u_wood2.flac': ('GOLD_TAPE_38_Horses', 'G38-05-Horse Walks on Wood Floor.flac', USC, CC0, 'лошадь идёт по доскам'),
    'u_mudstep.flac': ('Red_Library_Footsteps_4', 'R25-21-Muddy Footsteps with Bridle Rattles.flac', USC, CC0, 'шаги по грязи, брякает узда'),
    'u_mud.flac': ('Red_Library_Animals_Horses_4', 'R23-63-Horses in Mud.flac', USC, CC0, 'лошади идут по грязи'),
    'u_pulley.flac': ('GOLD_TAPE_27_Creaks', 'G27-04-Wood Pulley Creak.flac', USC, CC0, 'скрипит деревянный блок'),
    'u_barrel.flac': ('SSE_Library_WOOD', 'IMPACT/WOODImpt_Wooden barrel drop; several_CS_USC.flac', USC, CC0, 'роняют деревянную бочку'),
    'u_doors.flac': ('GOLD_TAPE_31_Doors', 'G31-08-Wooden Door Sounds.flac', USC, CC0, 'деревянная дверь'),
    'u_hardware.flac': ('Red_Library_Doors', 'R30-22-Wood Door Hardware Variety.flac', USC, CC0, 'ручка, щеколда, стук в деревянную дверь'),
    'door_hut.src': ('aporee_46305_52604', 'thehutatwatertower.wav', 'alas23/sala, Утена, Литва, 18 сентября 2019', PD, 'двери старой деревянной хибары хлопают на ветру'),
    'gate_marsh.src': ('aporee_55554_63501', '14921611Westwoodmarshgatecreakstrongwindsedit.mp3', 'Peter Cusack, Уэствудское болото, Англия, 29 января 2022', PD, 'деревянная калитка скрипит на ветру'),
    'v/n_soyuz.wav': ('NasaAudioHighlightReels', 'Launch-Sound_Soyuz-Launch.wav', NASA, PD, 'старт «Союза», снаружи'),
    'v/n_cabin2.wav': ('NasaAudioHighlightReels', 'Launch-Sound_Shuttle-Launch-In-Cabin.wav', NASA, PD, 'старт шаттла, из кабины'),
    'v/c_light.flac': ('SSE_Library_MECHANICAL', 'SWITCH/MECHSwtch_Footsteps; turning off several light switches_CS_USC.flac', USC, CC0, 'щёлкают выключатели света'),
    'v/c_click.flac': ('SSE_Library_MECHANICAL', 'CLICK/MECHClik_Metal clicks; several takes_CS_USC.flac', USC, CC0, 'щелчки металла'),
    'v/c_subair.flac': ('GOLD_TAPE_45_Submarine_Effects', 'G45-22-Submarine Air Conditioner.flac', USC, CC0, 'вентиляция подводной лодки'),
    'v/c_mothiss.flac': ('GOLD_TAPE_40_Motors', 'G40-05-Electric Motor with Hiss.flac', USC, CC0, 'электромотор с шипением воздуха'),
    'v/c_smallclock.flac': ('Red_Library_Machines_2', 'R28-22-Small Clock Ticking.flac', USC, CC0, 'тикают маленькие часы'),
    'v/c_clock3.flac': ('Red_Library_Machines_2', 'R28-23-Clock Ticking.flac', USC, CC0, 'тикают часы'),
    'v/c_manbr.flac': ('Red_Library_Voices_Mixed', 'R17-51-Man Breathing.flac', USC, CC0, 'мужчина дышит, слышен клапан'),
    'v/l_glasspour.flac': ('Red_Library_Foley_Props_5', 'R30-23-Pour Liquid from Bottle to Glass.flac', USC, CC0, 'из бутылки наливают в стакан'),
    'v/l_wbottle.flac': ('Red_Library_Water_1', 'R17-57-Water Bottle Pouring.flac', USC, CC0, 'льют воду из бутылки'),
    'v/l_clink.flac': ('Red_Library_Foley_Props_1', 'R15-86-Clinking and Bottle Down.flac', USC, CC0, 'звякнуло стекло, поставили бутылку'),
    'v/l_bell.flac': ('SSE_Library_BELLS', 'HANDBELL/BELLHand_Glass bell; medium size_CS_USC.flac', USC, CC0, 'стеклянный колокольчик'),
    'v/l_tray.flac': ('Red_Library_Foley_Props_5', 'R29-08-Small Metal Objects on Metal Tray.flac', USC, CC0, 'мелкие металлические предметы кладут на металлический поднос'),
    'v/l_coins.flac': ('Red_Library_Foley_Props_1', 'R15-81-Metal Clanking Coins.flac', USC, CC0, 'звякают монеты'),
    'v/l_pages.flac': ('Red_Library_Foley_Props_2', 'R17-54-Turning Magazine Pages.flac', USC, CC0, 'листают журнал'),
    'v/l_bubbling.flac': ('Red_Library_Water_2', 'R23-30-Water Bubbling.flac', USC, CC0, 'вода пузырится'),
    'b/nyhavn.src': ('aporee_41239_47055', 'Aporee170416001Cannonsandslidingbridge.mp3', 'Benjamin Trimoreau, Копенгаген, 16 апреля 2017', PD, 'пушечный салют издалека'),
    'b/janiculum.src': ('aporee_24933_28927', 'cannin.mp3', 'maciej janasik, Рим, холм Яникул, 2 сентября 2014', PD, 'полуденный выстрел из орудия рядом с толпой'),
    'b/candist.flac': ('SSE_Library_GUNS', 'CANNON/GUNCano_Distant cannon fire_CS_USC.flac', USC, CC0, 'пушки вдали'),
    'b/can1.flac': ('SSE_Library_GUNS', 'CANNON/GUNCano_Cannon shot_CS_USC.flac', USC, CC0, 'выстрел из пушки'),
    'b/can2.flac': ('SSE_Library_GUNS', 'CANNON/GUNCano_Big cannon with reverb_CS_USC.flac', USC, CC0, 'выстрел большой пушки'),
    'b/snort4.flac': ('GOLD_TAPE_38_Horses', 'G38-16-Four Horse Snorts.flac', USC, CC0, 'лошадь фыркает'),
    'b/snorts.flac': ('GOLD_TAPE_38_Horses', 'G38-08-Horses Snorting.flac', USC, CC0, 'лошади фыркают'),
    'u_dirt.flac': ('Red_Library_Animals_Horses_4', 'R22-05-Two Horses on Dirt Road.flac', USC, CC0, 'две лошади идут по грунтовой дороге'),
    'b/bridle.flac': ('Red_Library_Foley_Props_1', 'R12-62-Bridle and Leather Foley.flac', USC, CC0, 'уздечка и кожа в руках'),
    'b/gear2.flac': ('Red_Library_Foley_Props_5', 'R27-43-Metal Gear Rattles on Army.flac', USC, CC0, 'железное снаряжение брякает на солдатах'),
    'b/soldierwalk.flac': ('Red_Library_Footsteps_4', 'R17-22-Cowboy or Soldier Walking.flac', USC, CC0, 'идёт человек в сапогах и снаряжении'),
    'b/march1.flac': ('Red_Library_Footsteps_3', 'R11-19-Army Marching Steadily.flac', USC, CC0, 'отряд идёт в ногу'),
    'b/marchgravel.flac': ('Red_Library_Footsteps_4', 'R27-40-March on Gravel Road.flac', USC, CC0, 'отряд идёт в ногу по щебню'),
    'b/rockroll.flac': ('GOLD_TAPE_43_Seismic_Effects', 'G43-08-Large Rock Rolls Down Hill.flac', USC, CC0, 'большой камень катится с холма'),
    'b/stone.flac': ('SSE_Library_ROCKS', 'CRASH & DEBRIS/ROCKCrsh_Heavy stone falling onto stone_CS_USC.flac', USC, CC0, 'тяжёлый камень падает'),
    'b/snare.flac': ('Red_Library_Music', 'R17-07-Snare Drum.flac', USC, CC0, 'малый барабан'),
    'b/roll.flac': ('Red_Library_Music', 'R16-11-Snare Drum Roll.flac', USC, CC0, 'барабанная дробь'),
    'b/throat.flac': ('Red_Library_Voices_Men_1', 'R15-24-Man Clearing Throat and Coughing.flac', USC, CC0, 'мужчина откашливается'),
    'b/sigh.flac': ('Red_Library_Voices_Men_1', 'R15-42-Man Sighing.flac', USC, CC0, 'мужчина вздыхает'),
    'b/wheat.src': ('aporee_14377_16731', 'LongsdorfnordlichKornfeldimWind.mp3', 'Frank Schulte, Лонгсдорф, Люксембург, 7 августа 2012', PD, 'ветер в пшеничном поле'),
    'pen.flac': ('Red_Library_Foley_Props_1', 'R09-64-Pen or Tape Scratches.flac', USC, CC0, 'царапанье пера'),
}
L = lambda f, t, d, rate=1., lo=60, hi=None, fade=None, soft=False: dict(f=f, t=t, d=d, rate=rate, lo=lo, hi=hi, fade=fade, soft=soft)
C, T, A = 'sortcups.src', 'tools_stone.flac', 'mattress.src'
HEARTH, BLOWN, HEAP = 'sow/58_forge_1-coal-burning_8bar.wav', 'sow/60_forge_coal-burning-fan-close_4bar.wav', 'sow/55_forge_1-adding-coal_1bar.wav'
# One strike is one recording: nothing is laid over anything (29 Dec 2026, the author's ear: «режет слух», look for the thing itself).
# kind: (what the hand does, 'thing' = the very thing recorded, 'like' = another thing in its place, what was recorded, [takes])
KIT = {
    'tongs-up': ('щипцы сняли с камня', 'thing', 'железный ручной инструмент по камню', [L(T, t, d, fade=f) for t, d, f in ((14.02, .16, .05), (17.07, .24, .07), (13.94, .08, .04), (2.24, .30, .12), (20.19, .36, .12))]),
    'tongs-down': ('щипцы положили на камень', 'thing', 'железо упало на каменный пол', [L('metalstone.wav', 3.90, .55, .92, fade=.13), L('metalstone.wav', 2.19, .55, .92, fade=.13), L(T, 24.45, .4, fade=.08), L(T, 16.30, .12, fade=.05), L(T, 17.88, .3, fade=.08)]),
    'grip': ('губки щипцов взяли сосуд', 'like', 'железо о железо; нужно железо по глине', [L('miscmetal.wav', t, .25, .9, fade=.05) for t in (21.80, 25.00, 28.39, 30.30, 32.07, 34.49)]),
    'pot-stone': ('горшок стал на камень', 'like', 'керамическую кружку ставят на полку', [L(C, t, d, .94, fade=.07) for t, d in ((36.16, .17), (39.16, .15), (42.53, .12), (22.30, .25), (20.20, .2))]),
    'pot-coals': ('горшок сел в угли', 'like', 'уголь сыплется в кузнечный горн; нужен глиняный горшок, который ставят в угли', [L(HEAP, t, d, lo=90, fade=f) for t, d, f in ((.40, .42, .16), (.80, .40, .14), (1.20, .30, .10), (.21, .20, .06), (1.52, .34, .08))]),
    'coal': ('треснул уголь', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', 'cracks'),
    'bellows': ('мехи: выдох и вдох', 'like', 'ножной насос для матраса; нужны кузнечные мехи', [L(A, t, 1.04, .92, 70, 9000, soft=True) for t in (101.05, 102.12, 103.18, 104.25, 105.35, 106.42)]),
    'glass': ('взяли или поставили стекло', 'thing', 'стекло в мастерской стекла', [L('glasslab.flac', t, d, fade=.06, hi=12000) for t, d in ((98.15, .35), (109.31, .16), (110.98, .3), (449.02, .19), (523.23, .16), (554.35, .35), (592.83, .17))]),
    'scrape': ('металл повели по металлу', 'like', 'металл скользит', [L('slide.flac', t, .32, 1.1, 200, fade=.09) for t in (.85, 3.3, 6.15, 8.8, 11.2, 13.6)]),
    'scratch': ('перо по бумаге', 'like', 'царапанье пера; какого, не сказано, нужно гусиное', 'pen'),
    'crack': ('сосуд лопнул', 'thing', 'мелкое стекло бьётся и сыплется', [L('glassbreak.flac', a, 1.2, fade=.4) for a in (3.66, 13.72, 9.92)]),
}
# a drop of molten glass on marble: no recording, and by itself it is all but silent, so the kit has none (see chrono/SOUND.md)
# beds: kind: (what it is, thing or like, what was recorded, file, start, seconds, lo, hi)
BEDS = {
    'coals': ('угли тлеют и потрескивают', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', HEARTH, 0.05, 11.0, 90, None),
    'coals-near': ('жар вблизи', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', HEARTH, 13.0, 9.6, 120, None),
    'draught': ('гул углей под мехами', 'like', 'ровный гул огня', 'roar.flac', 19.2, 9.6, 50, 2500),
    'pour': ('жидкость льётся в сосуд', 'thing', 'воду льют в бутыль', 'pour1.flac', 7.6, 3.6, 150, None),
    'pour-2': ('жидкость льётся в сосуд, вторая', 'thing', 'воду льют в бутыль', 'pour1.flac', 21.6, 3.4, 150, None),
    'grains': ('сыплется стеклянная крошка', 'thing', 'осколки стекла сыплются', 'shards', 0, 3.0, 1800, None),
    'hiss': ('воздух уходит через узкое горло', 'like', 'пар или воздух под давлением; нужен газ из узкого горла', 'airhiss.flac', 8.0, 3.0, 400, None),
}
SNOW = ((53.31, .54), (47.83, .60), (52.37, .40), (43.18, .41), (54.73, .60), (49.27, .60), (41.05, .60), (22.59, .49), (11.75, .52), (45.29, .58), (41.74, .57), (13.16, .52))
CLOTH = 'cloth2.flac'
DUEL = {
    'snow': ('шаг по снегу', 'thing', 'шаги по снегу на замёрзшем водохранилище, около −7 °C', [L('sn_alaska.src', t, .68, lo=70) for t, _ in SNOW]),
    'cloth': ('тяжёлая ткань: полу отвели, шинель легла', 'thing', 'встряхивают тяжёлую ткань', [L(CLOTH, t, d, fade=.25) for t, d in ((.52, .40), (4.87, .40), (6.01, .36), (7.19, .42), (8.98, .38), (11.42, .42), (14.76, .40))]),
    'rustle': ('рука в рукаве, шинель снимают', 'thing', 'тяжёлая ткань в руках', [L(CLOTH, t, d, soft=True) for t, d in ((15.80, 1.5), (20.26, 1.7), (29.56, 1.6), (32.63, 1.6), (39.59, 1.5))]),
    'breath-in': ('вдох', 'thing', 'мужчина вдыхает у микрофона', [L('br1.flac', t, d, lo=180, hi=9000, soft=True) for t, d in ((1.62, 1.08), (5.04, .98), (8.26, 1.16))]),
    'breath-out': ('выдох', 'thing', 'мужчина выдыхает у микрофона', [L('br1.flac', t, d, lo=180, hi=9000, soft=True) for t, d in ((2.74, 1.0), (6.08, 1.0), (9.56, 1.3))]),
    'shot': ('выстрел', 'like', 'выстрелы из мушкета и кремнёвого ружья чёрным порохом; нужен капсюльный дуэльный пистолет', [L('musket.flac', .0, 3.2, lo=30), L('flint.flac', .115, 1.8, lo=30)]),
}
DUEL_BEDS = {
    'wind': ('ветер в открытом поле зимой', 'thing', 'метель, Грибеляй, 4 марта 2023', 'wi_blizz.src', 76.0, 17.4, 60, None),
}
TUB, GLOW = 'u_tub.flac', [f'sow/{n}_4bar.wav' for n in ('16_lokomo-a-100kg_1-red-glow4', '17_lokomo-a-100kg_1-yellow-glow4', '18_lokomo-a-100kg_1-white-glow4')]
S = lambda f, *at, **k: [L(f, t, d, soft=True, **k) for t, d in at]
H = lambda f, *at, **k: [L(f, t, d, **k) for t, d in at]
# the river: a person goes under and comes up, breath, a fire on the bank
RIVER = {
    'plunge': ('человек уходит под воду', 'like', 'человека окунают в чан; нужна река', H(TUB, (4.10, 1.0), (17.72, 1.6), (31.85, 1.45))),
    'rise': ('человек встаёт из воды, с него льёт', 'like', 'человека поднимают из чана; нужна река', S(TUB, (8.85, 3.3), (21.0, 3.3), (36.4, 3.3))),
    'drip': ('капля падает в воду', 'thing', 'капли в воду', H(TUB, (47.88, .16), (48.21, .16), (48.53, .14), (48.86, .16), (49.22, .16), (49.58, .18), lo=300)),
    'gasp': ('сбитое дыхание', 'thing', 'мужчина запыхался', S('u_outbreath.flac', (3.54, .55), (4.88, .62), (6.03, .72), (7.50, .78), lo=120, hi=9000)),
    'breath-in': DUEL['breath-in'], 'breath-out': DUEL['breath-out'],
    'breath-woman': ('дышит женщина', 'thing', 'женщина дышит', S('u_wbreath.flac', (2.82, .72), (4.05, .5), (5.72, .66), (8.18, .7), (10.14, .7), lo=180, hi=6000)),
    'spark': ('треснуло в костре', 'thing', 'костёр', ('cracks', 'fi_marley.src', 'fi_lit.src')),
}
RIVER_BEDS = {
    'shore': ('волна у берега', 'thing', 'мелкая волна на озере в ветер', 'lap_lake.src', 62.0, 15.0, 110, None),
    'ripple': ('рябь у самой воды', 'thing', 'рябь Влтавы у причала', 'lap_vltava.src', 44.0, 15.0, 900, None),
    'splashing': ('плещутся в воде', 'thing', 'сильный плеск в воде', 'u_heavy.flac', 3.4, 5.6, 90, None),
    'campfire': ('костёр', 'thing', 'небольшой костёр', 'fi_marley.src', 206.0, 16.0, 120, None),
    'campfire-2': ('костёр, треск пореже', 'thing', 'костёр в сумерках у озера', 'fi_dusk.src', 64.5, 15.0, 120, None),
}
# the post station: smithy, well, horses, doors
STATION = {
    'anvil': ('молот по наковальне', 'thing', 'молот по раскалённому железу на наковальне', [L(f, t, 1.1, lo=80) for f in GLOW for t in ((2.98, 5.98, 8.97) if '16' in f else (2.98, 5.97) if '17' in f else (2.98, 5.98, 8.97))]),
    'quench': ('раскалённое железо в воду', 'thing', 'раскалённое железо опускают в воду', S('sow/110_steel_hot-to-water_4bar.wav', (.62, 4.0))),
    'coal-add': ('в горн подсыпали угля', 'thing', 'в горн подсыпают уголь', S(HEAP, (.18, 2.3))),
    'hoof-boards': ('копыто по доскам', 'thing', 'лошадь идёт по доскам', H('u_wood2.flac', (14.59, .22), (16.75, .22), (19.96, .24), (20.28, .24), (22.59, .26), (23.46, .22), (25.61, .22), (33.87, .26), fade=.08)),
    'mud-bridle': ('шаг по грязи, брякнула узда', 'thing', 'шаги по грязи с уздой', H('u_mudstep.flac', (8.95, .45), (11.55, .3), (13.95, .32), (21.50, .34), (23.71, .34), (29.55, .36))),
    'windlass': ('ворот колодца', 'like', 'скрипит деревянный блок; нужен колодезный ворот', S('u_pulley.flac', (1.76, 1.3), (8.0, 1.35), (19.88, 1.6), (22.18, .92), (27.53, 1.3))),
    'bucket': ('ведро стукнуло о сруб', 'like', 'роняют деревянную бочку; нужно деревянное ведро', H('u_barrel.flac', (1.34, .4), (6.98, .4), (18.55, .4), (22.68, .4), (30.95, .4), rate=1.25, fade=.1)),
    'door-shut': ('дверь закрыли', 'thing', 'деревянная дверь', H('u_doors.flac', (2.95, .48), (10.42, .4), (17.01, .4), (23.54, .45), (36.89, .45), (45.40, .45))),
    'door-hut': ('дверь избы на ветру', 'thing', 'двери старой деревянной хибары', H('door_hut.src', (14.08, .6), (27.05, .7), (27.98, 1.0), (102.04, .45), (106.26, .5), (138.38, .6))),
    'latch': ('щеколда, ручка двери', 'thing', 'ручка и щеколда деревянной двери', H('u_hardware.flac', (1.47, .36), (2.01, .3), (14.52, .28), (18.0, .3), (37.12, .4), (37.76, .2))),
    'knock': ('постучали в дверь', 'thing', 'стук в деревянную дверь', S('u_hardware.flac', (20.57, 1.2), (22.89, 1.3), (26.41, .65), (28.71, 1.05))),
    'gate-creak': ('скрипнули ворота', 'like', 'скрипит деревянная калитка; нужны ворота двора', S('gate_marsh.src', (35.95, 1.0), (8.62, .45), (92.45, .45), (187.33, .34), (61.77, .6), (84.24, .26), lo=200)),
    'scratch': KIT['scratch'],
}
STATION_BEDS = {
    'forge': BEDS['coals'][:1] + ('thing', 'уголь горит в кузнечном горне') + BEDS['coals'][3:],
    'hooves-mud': ('лошади идут по грязи', 'thing', 'лошади в грязи', 'u_mud.flac', 17.0, 13.0, 80, None),
    'bucket-pour': ('льют воду из ведра', 'like', 'воду льют в чан; нужно ведро в колоду', 'u_pourtub.flac', 5.5, 14.0, 120, None),
}
V = 'v/'
# the cabin of the Vostok: nothing of 1961 with free rights was found, so all is marked for what it is
CABIN = {
    'toggle': ('щёлкнул тумблер', 'like', 'выключатели света; нужен тумблер авиационного типа', H(V + 'c_light.flac', (2.26, .16), (3.06, .17), (3.82, .11), (4.44, .1))),
    'click': ('щелчок замка, металла', 'like', 'щелчки металла; нужен замок ремня или шлема', H(V + 'c_click.flac', (4.35, .14), (6.48, .12), (8.14, .16), (12.61, .15), (15.78, .22), (19.45, .25))),
    'suit': ('шорох скафандра', 'like', 'тяжёлая ткань в руках; нужен скафандр или плотная куртка', DUEL['rustle'][3]),
    'suit-move': ('рука в скафандре двинулась', 'like', 'встряхивают тяжёлую ткань; нужен скафандр или плотная куртка', DUEL['cloth'][3]),
    'breath-in': DUEL['breath-in'], 'breath-out': DUEL['breath-out'],
    'liftoff': ('старт снаружи: удар зажигания и рёв', 'like', 'старт «Союза», ракеты той же семьи; нужен «Восток» 1961 года', S(V + 'n_soyuz.wav', (17.55, 12.0), lo=25)),
    'liftoff-cabin': ('старт изнутри: толчок, дрожь, рёв', 'like', 'старт шаттла из кабины; нужен «Восток» 1961 года', S(V + 'n_cabin2.wav', (22.9, 15.0), lo=25)),
}
CABIN_BEDS = {
    'fan': ('вентилятор кабины', 'like', 'вентиляция подводной лодки; нужен вентилятор корабля', V + 'c_subair.flac', 10.0, 7.0, 60, None),
    'fan-2': ('вентилятор посуше, с воздухом', 'like', 'электромотор с шипением воздуха; нужен вентилятор корабля', V + 'c_mothiss.flac', 12.0, 7.0, 60, None),
    'watch': ('часы на приборной доске', 'like', 'маленькие часы; нужны бортовые часы', V + 'c_smallclock.flac', 5.0, 4.734, 250, None),
    'watch-2': ('часы, ход громче', 'like', 'механические часы; нужны бортовые часы', V + 'c_clock3.flac', 5.0, 4.732, 250, None),
    'helmet': ('дыхание с клапаном', 'like', 'мужчина дышит, слышен клапан; нужен гермошлем', V + 'c_manbr.flac', 5.2, 5.11, 200, None),
    'roar-cabin': ('гул выведения изнутри', 'like', 'старт шаттла из кабины; нужен «Восток» 1961 года', V + 'n_cabin2.wav', 65.0, 10.0, 25, None),
    'roar-out': ('рёв двигателей снаружи', 'like', 'старт «Союза», ракеты той же семьи; нужен «Восток» 1961 года', V + 'n_soyuz.wav', 24.0, 9.0, 25, None),
}
# Lomonosov's table: ink, liquid, glass, the brass balance, the journal; a sediment falls without a sound
TABLE = {
    'scratch': KIT['scratch'],
    'pour-glass': ('налили в стакан', 'thing', 'из бутылки наливают в стакан', S(V + 'l_glasspour.flac', (2.0, .66), (10.55, .8), (13.36, .62), lo=250) + S(V + 'l_wbottle.flac', (6.62, 2.4), (16.1, 2.6), lo=250)),
    'glass': KIT['glass'],
    'glass-glass': ('стекло о стекло', 'thing', 'звякнуло стекло', H(V + 'l_clink.flac', (.16, .4), (.83, .4), (3.44, .45), (4.13, .45), fade=.12)),
    'glass-ring': ('стекло зазвенело', 'like', 'стеклянный колокольчик; нужен тонкий стакан', H(V + 'l_bell.flac', (8.75, 2.2), (17.30, 2.2), lo=300)),
    'weight': ('гирька на чашку весов', 'like', 'мелкий металл на металлический поднос; нужна латунная гирька', H(V + 'l_tray.flac', (6.15, .3), (7.44, .26), (12.26, .35), (13.36, .3), (10.94, .22), lo=300)),
    'pans': ('чашки весов звякнули', 'like', 'звякают монеты; нужны латунные чашки на цепочках', H(V + 'l_coins.flac', (.32, .5), (1.36, .6), (2.9, .75), lo=600)),
    'page': ('перевернули страницу журнала', 'like', 'листают журнал; нужна плотная тряпичная бумага', S(V + 'l_pages.flac', (.95, .55), (1.83, .32), (2.54, .32), (3.27, .22), (4.25, .62), (5.5, .45), (6.55, 1.05), lo=250)),
}
TABLE_BEDS = {
    'pour': BEDS['pour'], 'pour-2': BEDS['pour-2'], 'hiss': BEDS['hiss'],
    'bubbles': ('газ идёт пузырями через жидкость', 'like', 'вода пузырится; нужен уксус с мелом', V + 'l_bubbling.flac', 8.0, 12.0, 120, None),
}
B = 'b/'
# the ranks and the reserve at Borodino. Muskets, a cry and a fall stand in Austerlitz's own track; no command is recorded, and none is made up
FIELD = {
    'gun-far': ('пушка далеко', 'like', 'пушечный салют издалека; из каких орудий, не сказано, нужно орудие с чёрным порохом', S(B + 'nyhavn.src', (45.36, 2.1), (50.32, 2.1), (15.48, 2.0), (35.32, 2.0), lo=35, hi=700)),
    'gun-mid': ('пушка в нескольких сотнях шагов', 'like', 'пушки вдали; какие, не сказано, нужно орудие с чёрным порохом', S(B + 'candist.flac', (3.38, 2.1), (8.96, 1.5), (12.58, 1.3), (14.34, 1.2), (28.93, 2.0), lo=30)),
    'gun-near': ('своя батарея рядом', 'like', 'выстрелы из более поздних орудий; нужно орудие с чёрным порохом', S(B + 'janiculum.src', (164.02, 1.8), lo=30) + S(B + 'can1.flac', (0, 2.8), lo=30) + S(B + 'can2.flac', (.22, 2.6), lo=30)),
    'ball-roll': ('ядро катится', 'like', 'большой камень катится с холма; нужен чугунный шар по дёрну', S(B + 'rockroll.flac', (11.05, 1.1), (12.8, .7), (17.9, 1.4), (19.5, 1.0), lo=60, hi=7000)),
    'ball-hit': ('ядро ударило в землю', 'like', 'тяжёлый камень падает на камень; нужен чугунный шар в дёрн', H(B + 'stone.flac', (.27, .6), (2.63, .6), (4.52, .6), (6.66, .6), lo=30, hi=2500, rate=.8)),
    'snort': ('лошадь фыркнула', 'thing', 'лошади фыркают', S(B + 'snort4.flac', (2.04, .45), (4.36, .47), (6.2, .5), (8.55, .47), lo=120) + S(B + 'snorts.flac', (8.38, .48), (10.0, .4), (28.6, .45), (30.15, .4), lo=120)),
    'hoof': ('лошадь переступила', 'thing', 'лошади идут по грунтовой дороге', H('u_dirt.flac', (5.23, .16), (6.30, .16), (7.37, .16), (10.19, .18), (13.84, .18), (9.36, .16), fade=.06, lo=60)),
    'bridle': ('уздечка, ремни', 'thing', 'уздечка и кожа в руках', S(B + 'bridle.flac', (3.92, .35), (9.83, .32), (12.26, .8), (14.45, .8), (17.05, .8), (20.46, .65), lo=200)),
    'gear': ('звякнуло железо на солдате', 'like', 'железное снаряжение на солдатах 20 века; нужны ружьё, тесак, манерка', S(B + 'gear2.flac', (5.61, .25), (6.55, .32), (9.92, .6), (12.61, .5), (17.01, .22), (22.30, .33), lo=250)),
    'rustle': DUEL['rustle'],
    'step': ('шаг по земле, сапог и ремни', 'thing', 'человек в сапогах и снаряжении', H(B + 'soldierwalk.flac', (2.88, .32), (4.42, .34), (5.81, .22), (7.45, .33), (8.12, .3), (9.67, .33), (11.03, .34), (12.58, .32), lo=60)),
    'cough': ('закашлялся в шеренге', 'thing', 'мужчина откашливается', S(B + 'throat.flac', (.38, .55), (2.0, .42), lo=100)),
    'sigh': ('вздохнул', 'thing', 'мужчина вздыхает', S(B + 'sigh.flac', (8.55, .75), (13.25, .9), (25.1, 1.0), (29.6, .75), lo=180)),
    'drum-beat': ('барабан бьёт', 'like', 'малый барабан 20 века; нужен глубокий армейский барабан', S(B + 'snare.flac', (4.86, 2.7), (24.1, 2.9), lo=60)),
}
FIELD_BEDS = {
    'wheat': ('ветер в поле', 'thing', 'ветер в пшеничном поле, август', B + 'wheat.src', 40.0, 9.5, 60, None),
    'march': ('отряд идёт в ногу', 'like', 'отряд в ногу, 89 шагов в минуту; нужен строй по земле', B + 'march1.flac', 5.0, 5.423, 50, None),
    'march-road': ('отряд идёт по дороге', 'thing', 'отряд в ногу по щебню, около 107 шагов в минуту', B + 'marchgravel.flac', 5.0, 5.045, 50, None),
    'drum-roll': ('барабанная дробь', 'like', 'дробь на малом барабане; нужен глубокий армейский барабан', B + 'roll.flac', 1.5, 4.5, 40, None),
}
PACKS = {'forge': ('', KIT, BEDS), 'duel': ('duel/', DUEL, DUEL_BEDS), 'river': ('river/', RIVER, RIVER_BEDS), 'station': ('station/', STATION, STATION_BEDS), 'cabin': ('cabin/', CABIN, CABIN_BEDS), 'table': ('table/', TABLE, TABLE_BEDS), 'field': ('field/', FIELD, FIELD_BEDS)}      # folder under docs/audio/foley/, strikes, beds
cache = {}
def load(src, f):
    if f not in cache:
        with tempfile.TemporaryDirectory() as d:
            w = os.path.join(d, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(src, f), '-ar', str(SR), w], check=True)
            cache[f] = sf.read(w, always_2d=True)[0].mean(1)
    return cache[f]
def band(x, lo, hi):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def quieten(x, noise, most=12.):
    """the hiss of an old tape taken down by at most `most` dB, by the noise heard just before the strike"""
    if len(noise) < 2048: return x
    n = np.sqrt((abs(stft(noise, SR, nperseg=512)[2]) ** 2).mean(1))[:, None]
    _, _, Z = stft(x, SR, nperseg=512); g = np.clip(1 - (1.6 * n / (abs(Z) + 1e-9)) ** 2, 10 ** (-most / 20), 1)
    return istft(Z * g, SR, nperseg=512)[1][:len(x)]
def layer(src, l):
    x = load(src, l['f']); a = int(l['t'] * SR); n = int(l['d'] * SR)
    y = quieten(np.r_[x[a:a + n], np.zeros(512)], x[max(0, a - 9600):max(0, a - 960)])[:n]
    if l['rate'] != 1: y = resample_poly(y, 100, round(100 * l['rate']))
    y = band(y, l['lo'], l['hi'])
    if not l['soft']:                                  # the blow is heard in the frame of the touch: what swells before it is cut
        e = np.sqrt(np.convolve(y ** 2, np.ones(96) / 96, 'same')); on = int(np.argmax(e > e.max() * .5)); y = y[max(0, on - 72):]
    if l['fade']:
        p = min(int(np.argmax(abs(y) > abs(y).max() * .9)), int(.09 * SR)); t = (np.arange(len(y)) - p).clip(0) / SR; y = y * np.exp(-t / l['fade'])
    y[:48] *= np.linspace(0, 1, 48); k = int(len(y) * (.12 if l['soft'] else .45)); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2      # nothing recorded ends at a cut
    return y / (loud(y) + 1e-9)
def loud(y, w=2400):
    p = np.convolve(y ** 2, np.ones(w) / w); return float(np.sqrt(p.max()))
def cracks(src, n=9, a=HEARTH, b=BLOWN):
    """single cracks that stand clear in a fire; `a` and `b` are two recordings of it"""
    got = []
    for f in (a, b):
        x = band(load(src, f), 700, None); h = 96; m = len(x) // h; e = 20 * np.log10(abs(x[:m * h].reshape(m, h)).max(1) + 1e-7); base = np.median(e)
        for k in np.argsort(-e)[:400]:
            if k < 60 or k > m - 80 or e[k] - base < 16 or e[k - 25:k - 3].max() > e[k] - 13 or e[k + 25:k + 60].max() > e[k] - 13: continue
            if any(g[1] == f and abs(g[2] - k * h) < SR for g in got): continue
            got.append((e[k] - base, f, int(k * h)))
    pick = sorted([g for g in got if g[1] == b], reverse=True)[:5]; pick += sorted([g for g in got if g[1] == a], reverse=True)[:n - len(pick)]
    return [L(f, round(p / SR - .012, 3), .13, lo=250, fade=.022) for _, f, p in pick]
def pen(src):
    x = band(load(src, 'pen.flac'), 800, None); h = 480; e = abs(x[:len(x) // h * h].reshape(-1, h)).max(1); out = []
    for k in np.argsort(-e):
        if all(abs(k - q) > 22 for q in out) and 3 < k < len(e) - 16: out.append(int(k))
        if len(out) == 6: break
    return [L('pen.flac', k * h / SR - .02, .13, lo=900, fade=.05) for k in out]
def loop(x, n, xf):
    """n samples that run on into themselves: the end is laid over what comes before the start"""
    y = x[xf:xf + n].copy(); r = np.linspace(0, 1, xf); y[-xf:] = y[-xf:] * np.cos(r * np.pi / 2) + x[:xf] * np.sin(r * np.pi / 2); return y
def shards(src, n, xf):
    x = load(src, 'glassbreak.flac'); parts = [x[int(a * SR):int((a + d) * SR)] for a, d in ((4.05, 1.1), (14.15, 1.2), (2.45, .9), (5.0, .5))]
    out = np.zeros(n + 2 * xf + SR); at = 0; f = 4800
    for p in parts * 2:
        p = p / (np.sqrt((p ** 2).mean()) + 1e-9); env = np.sqrt(np.convolve(p ** 2, np.ones(9600) / 9600, 'same') + .02); p = p / env; w = np.ones(len(p)); w[:f] = np.linspace(0, 1, f); w[-f:] = w[:f][::-1]
        if at + len(p) > len(out): break
        out[at:at + len(p)] += p * w; at += len(p) - f
    return out[2400:]
def mp3(path, y, rate):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); sf.write(w, y, SR, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-b:a', rate, '-map_metadata', '-1', path], check=True)

def pack(src, out, KIT, BEDS, used):
    os.makedirs(out, exist_ok=True); man = {'strikes': {}, 'beds': {}}; buf = [np.zeros(4800)]; at = 4800
    GAP = 4800
    for k, (what, true, rec, v) in KIT.items():
        v = cracks(src, 9, *v[1:]) if v[0] == 'cracks' else cracks(src) if v == 'cracks' else pen(src) if v == 'pen' else v; rows = []
        for l in v:
            y = layer(src, l); y *= min(10 ** (-15 / 20) / loud(y), .84 / abs(y).max())
            rows.append([round(at / SR, 4), round(len(y) / SR, 4)]); buf += [y, np.zeros(GAP)]; at += len(y) + GAP
            used.setdefault(l['f'], set()).add(k)
        man['strikes'][k] = {'what': what, 'true': true, 'recorded': rec, 'at': rows}
    mp3(os.path.join(out, 'strikes.mp3'), np.concatenate(buf), '192k')
    buf, at, wrap = [np.zeros(2400)], 2400, SR // 4
    for k, (what, true, rec, f, t, d, lo, hi) in BEDS.items():
        n = int(d * SR); xf = int(min(1.2, d / 5) * SR)
        x = shards(src, n, xf) if f == 'shards' else load(src, f)[int(t * SR):int(t * SR) + n + xf + 10]
        x = band(x, lo, hi); y = loop(x, n, xf); y *= 10 ** (-23 / 20) / np.sqrt((y ** 2).mean())
        big = abs(y) > .4; y = np.where(big, np.sign(y) * (.4 + .3 * np.tanh((abs(y) - .4) / .3)), y)
        man['beds'][k] = {'what': what, 'true': true, 'recorded': rec, 'at': [round((at + wrap) / SR, 4), round(n / SR, 4)]}
        buf += [y[-wrap:], y, y[:wrap], np.zeros(2400)]; at += n + 2 * wrap + 2400; used.setdefault('glassbreak.flac' if f == 'shards' else f, set()).add(k)
    mp3(os.path.join(out, 'beds.mp3'), np.concatenate(buf), '160k')
    json.dump(man, open(os.path.join(out, 'foley.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(out.split('audio/')[1], {k: len(v['at']) for k, v in man['strikes'].items()}, [os.path.getsize(os.path.join(out, f)) // 1024 for f in ('strikes.mp3', 'beds.mp3')], 'KB')

def main(src):
    used = {}
    for sub, kit, beds in PACKS.values(): pack(src, os.path.join(OUT, sub), kit, beds, used)
    ALL = {k: v for _, a, b in PACKS.values() for k, v in {**a, **b}.items()}
    rows = [{'file': f, 'item': f'https://archive.org/details/{SOURCES[f][0]}', 'name': SOURCES[f][1], 'by': SOURCES[f][2], 'rights': SOURCES[f][3], 'what': SOURCES[f][4], 'used': sorted(ks)} for f, ks in sorted(used.items())]
    json.dump({'checked': '2026-12-29', 'sounds': rows}, open(os.path.join(ROOT, 'data', 'research', 'rights', 'sounds.json'), 'w'), ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, 'LICENSE.txt'), 'w') as o:
        o.write('Общий набор живых звуков ChronoGlobe (docs/audio/foley/)\n\nВсе звуки записаны микрофоном. Записи в общественном достоянии (Public Domain Mark) или отданы без условий (CC0);\nправа прочитаны на странице каждой записи 29 декабря 2026. Нарезка, сведение и громкость: chrono/tools/foley.py.\nКаждый удар взят из одной записи, ничто ни на что не наложено. Помета «замена» значит, что записан похожий предмет, а не тот самый.\n\n')
        for r in rows: o.write(f"{r['what']}\n  {r['by']}\n  {r['item']}" + (f"  «{r['name']}»" if r['name'] else '') + f"\n  {'CC0 1.0' if 'zero' in r['rights'] else 'Public Domain Mark 1.0'}  {r['rights']}\n  звучит как: {', '.join(ALL[k][0] + (' (замена)' if ALL[k][1] == 'like' else '') for k in r['used'])}\n\n")

if __name__ == '__main__': main(sys.argv[1])

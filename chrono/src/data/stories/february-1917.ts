/* data/stories/february-1917.ts — small stories of the February of 1917: the bread queue on the Vyborg side, the morning of 23 February (8 March), and the Tauride palace, the night of 27 February (12 March) (BOARD H-32, H-33; core/stories.ts lays them on the figures).

   What was read, page by page, in the text of the archive.org copies: А. Г. Шляпников, «Семнадцатый год», кн. 1 (1923), с. 74–75, the leaflet of the Women's Day (прил. 17, с. 306–308),
   the police digest of 23 February (с. 77–85) and the governor's report № 823 (с. 335–336); В. Н. Каюров, «Шесть дней Февральской революции» («Пролетарская революция», 1923, № 1, с. 158).
   For the palace: Н. Суханов, «Записки о революции», кн. 1 (1919), с. 98–107; В. В. Шульгин, «Дни» (1925), с. 120–121. The words are those the two eyewitnesses put down.
   In the queue nobody named is shown. The digest speaks of the motormen's keys at about one o'clock, the scene stands at half past ten: that story says so.
   Who stood by whom, the order and the gestures are ours, and every story says it. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const POLICE = (pages: string) => at('police1917', `с. ${pages}`), SHL = (pages: string) => at('shlyapnikov1923', `с. ${pages}`), KAY = at('kayurov1923', 'с. 158'), LEAF = at('shlyapnikov1923', 'прил. 17, с. 306—308');
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Имени источник не даёт, облик наш. ';

const comrade: Figure = { id: 'tokar', space: 'street', dress: 'worker-1917', pose: 'stand', at: [14.5, 7.9], turn: 110, palette: [0x33383c, 0x3a3632, 0x4a4640], height: 1.71, years: 41,
  wears: { coat: 'poddyovka', color: 0x2f3a44, hat: 'cap', hatColor: 0x2a2826, feet: 'boots' },
  note: once('Рабочий завода. Не уверен, что бастовать пора.', NOBODY + 'Каюров, рабочий завода «Эриксон», «был крайне возмущен поведением забастовавших», а потом решили поддержать (с. 158); этот человек — не он.', KAY) };

const bread: Tales = { people: [comrade], stories: [
  { id: 'leaflet', round: 100,
    tells: once('Работница читает соседке листок к Женскому дню. Подходит городовой, и листок исчезает в рукаве.', 'Листок ходил по городу «кое-где» (Шляпников, с. 74), слова — из него самого (прил. 17). Кто его читал в этой очереди и как прятал, не записано: это наше.', SHL('74'), LEAF),
    cast: {
      'q-2': { steps: [
        { t: 0, face: 'q-lady', does: { act: 'read-aloud', with: 'q-lady', holds: 'paper', says: '«Страшная дороговизна растет во всех городах, голод стучится во все окна».', note: once('Читает вполголоса.', 'Листок — прил. 17, с. 307.', LEAF) } },
        { t: 18, does: { act: 'read-aloud', with: 'q-lady', holds: 'paper', says: '«Мы часами стоим в очередях. Дети наши голодают».', note: once('Читает дальше: это про них самих.', 'Листок — прил. 17, с. 307.', LEAF) } },
        { t: 36, does: { act: 'read-aloud', with: 'q-lady', holds: 'paper', says: '«Дорогие товарищи-женщины, долго ли мы будем еще все терпеть молча…»', note: once('Дошла до главного.', 'Листок — прил. 17, с. 308.', LEAF) } },
        { t: 50, face: [0, -9.4], does: { act: 'wait', goal: 'Чтобы городовой прошёл мимо.', note: ours('Листок в рукаве. Смотрит на дверь, будто ждёт хлеба.', HERE, SHL('74')) } },
        { t: 84, face: 'q-lady', does: { act: 'listen', with: 'q-lady', note: ours('Ушёл. Соседка просит: дальше.', HERE, LEAF) } }] },
      'q-lady': { steps: [
        { t: 0, face: 'q-2', does: { act: 'listen', with: 'q-2', note: ours('Дама слушает работницу. Хлеба нет у обеих.', '«Масса женщин, притом не только работниц» — Троцкий, т. 1, с. 127; что она слушает листок, — наше.', at('trotsky1931', 'т. 1, с. 127', 'S')) } },
        { t: 48, face: [0.2, -7.0], does: { act: 'look-out', at: [0.2, -7.0], note: ours('Первой замечает шинель.', HERE, SHL('74')) } },
        { t: 82, face: 'q-2', does: { act: 'talk', with: 'q-2', goal: 'Дослушать до конца.', note: ours('Кивает: читайте.', HERE, LEAF) } }] },
      gorodovoy: { steps: [
        { t: 0, does: 0 },
        { t: 44, by: [[1.8, -7.05], [0.2, -7.0]], face: 'q-2', does: { act: 'look-out', with: 'q-2', note: ours('Прошёлся вдоль хвоста: о чём тут читают?', 'Полиция в этот день следила за толпами на Выборгской стороне (Свод сведений, с. 77); этот обход — наш.', POLICE('77')) } },
        { t: 72, by: [[1.8, -7.05], [3.4, -7.4]], face: [12, 0], does: 0 }] },
    } },
  { id: 'cards', round: 92,
    tells: once('По хвосту идёт слух о карточках: фунт на взрослого, полфунта на малолетнего. Солдатка с ребёнком приходит переспросить.', 'Слух и меры — донесение градоначальника от 23 февраля, с. 335—336: из-за него хлеб «быстро расхватывается». Кто пересказывал слух здесь — наше.', POLICE('335—336')),
    cast: {
      'q-talk-2': { steps: [
        { t: 0, face: 'q-talk-1', does: { act: 'talk', with: 'q-talk-1', says: '«По карточкам будет отпускаться по 1 фунту на каждого взрослого и по пол-фунта на малолетнего».', note: once('Пересказывает слух.', 'Слух передан градоначальником, с. 335; кто его повторял, не сказано.', POLICE('335')) } },
        { t: 26, face: [-6.2, -7.05], does: { act: 'talk', with: 'q-infant', says: '«По пол-фунта на малолетнего».', note: once('Повторяет для солдатки.', 'Донесение градоначальника, с. 335.', POLICE('335')) } },
        { t: 50, face: 'q-talk-1', does: { act: 'listen', with: 'q-talk-1', note: ours('Слушает: а хватит ли и на карточки?', HERE, POLICE('336')) } }] },
      'q-talk-1': { steps: [
        { t: 0, face: 'q-talk-2', does: { act: 'listen', with: 'q-talk-2', note: ours('Слушает и не верит.', HERE, POLICE('335—336')) } },
        { t: 48, does: { act: 'talk', with: 'q-talk-2', goal: 'Взять сегодня впрок, пока дают.', note: once('Решает брать про запас.', '«Быстро расхватывается ранее пришедшими в лавку покупателями, очевидно, в запас» (градоначальник, с. 336); что решила она — наше.', POLICE('336')) } }] },
      'q-infant': { steps: [
        { t: 0, face: 'q-boy', does: 0 },
        { t: 14, by: [[-7.5, -7.1], [-6.2, -7.05]], face: 'q-talk-2', does: { act: 'listen', with: 'q-talk-2', goal: 'Узнать, сколько дадут на ребёнка.', note: ours('Спрашивает: а на грудного?', HERE, POLICE('336')) } },
        { t: 52, by: [[-7.5, -7.1], [-7.6, -8.1]], face: [0, -9.4], does: 0 }] },
      'q-old': { steps: [
        { t: 0, does: 0 },
        { t: 30, face: 'q-talk-2', does: { act: 'count', holds: 'none', note: ours('Считает по пальцам, сколько выйдет на его семью.', HERE, POLICE('336')) } },
        { t: 58, does: 0 }] },
    } },
  { id: 'place', round: 88,
    tells: ours('Работница видит колонну и выходит из хвоста. Пойти со своими или достоять за хлебом? Она возвращается к очереди.', 'Каюров: очереди за хлебом «в сущности и явились толчком к забастовке» (с. 158). Эта женщина и её выбор — наши.', KAY, SHL('74')),
    cast: {
      'q-last': { steps: [
        { t: 0, does: 0 },
        { t: 10, by: [[-9.5, -7.3], [-9.3, -6.95]], face: [30, 2.5], does: { act: 'look-out', at: [30, 2.5], goal: 'Понять, чья это колонна: свои или чужие.', note: once('Слышит: «Долой войну!» и «Хлеба!»', 'Крики колонны — Шляпников, с. 74; что она их слышит, — наше.', SHL('74')) } },
        { t: 38, face: 'q-cabman', does: { act: 'talk', with: 'q-cabman', note: ours('Просит постеречь место.', HERE, KAY) } },
        { t: 54, face: [30, 2.5], does: { act: 'wait', note: ours('Стоит между хвостом и мостовой.', HERE, KAY) } },
        { t: 68, by: [[-9.5, -7.3], [-9.2, -8.15]], face: [0, -9.4], does: 0 }] },
      'q-cabman': { steps: [
        { t: 0, does: 0 },
        { t: 36, face: [-9.3, -6.95], does: { act: 'listen', with: 'q-last', note: ours('Кивает: постою.', HERE, KAY) } },
        { t: 56, does: 0 }] },
    } },
  { id: 'delegate', round: 104,
    tells: once('Делегатка текстильщиц зовёт завод бастовать. Металлисты спорят между собой и всё-таки соглашаются.', 'Каюров, с. 158: делегатки пришли «с заявлением о поддержке»; он сам был «крайне возмущен», но решение поддержать приняли «скрепя сердце». Совещались в коридоре завода «Эриксон»; ворота, эти трое и жесты — наши.', KAY),
    cast: {
      delegatka: { steps: [
        { t: 0, face: 'metallist', does: 0 },
        { t: 26, face: 'tokar', does: { act: 'talk', with: 'tokar', goal: 'Чтобы завод вышел вместе с фабрикой.', note: once('Говорит со вторым: он сомневается.', 'С чем пришли делегатки — Каюров, с. 158; кому именно она говорила, — наше.', KAY) } },
        { t: 48, does: { act: 'wait', with: 'metallist', note: ours('Ждёт, пока двое договорятся.', HERE, KAY) } },
        { t: 76, face: [22, 3.5], does: { act: 'signal', at: [22, 3.5], note: ours('Машет своим: идут!', HERE, SHL('74')) } },
        { t: 92, does: 0 }] },
      metallist: { steps: [
        { t: 0, does: { act: 'listen', with: 'delegatka', note: once('Выслушивает её.', 'Каюров, с. 158; кто встречал делегаток, он не пишет.', KAY) } },
        { t: 46, face: 'tokar', does: { act: 'argue', with: 'tokar', goal: 'Решить: поддержать работниц или ждать.', note: once('Спорит с товарищем.', 'О совещании — Каюров, с. 158; оно шло в коридоре завода, не у ворот.', KAY) } },
        { t: 72, face: 'delegatka', does: { act: 'bow', with: 'delegatka', note: once('Соглашается, «скрепя сердце».', 'Каюров, с. 158: «приняли (надо оговориться, скрепя сердце) решение поддержать забастовавших работниц».', KAY) } },
        { t: 84, does: { act: 'listen', with: 'delegatka', note: ours('Слушает, куда выходить.', HERE, KAY) } }] },
      tokar: { steps: [
        { t: 0, does: { act: 'look-out', at: [30, 2.5], note: ours('Смотрит на колонну и хмурится.', HERE, KAY) } },
        { t: 22, by: [[14.0, 8.3]], face: 'delegatka', does: { act: 'listen', with: 'delegatka', note: ours('Подходит послушать.', HERE, KAY) } },
        { t: 46, face: 'metallist', does: { act: 'argue', with: 'metallist', goal: 'Удержать завод от стачки до срока.', note: once('Возражает: не время.', 'Накануне партийный комитет призывал «воздерживаться от частичных выступлений» — Каюров, с. 158; этот спорщик — наш.', KAY) } },
        { t: 74, face: [11.0, 12.0], does: { act: 'signal', at: [11.0, 12.0], note: ours('Машет во двор: выходите.', HERE, KAY) } },
        { t: 90, by: [[14.5, 7.9]], face: [30, 2.5], does: { act: 'look-out', at: [30, 2.5], note: ours('Теперь ждёт колонну.', HERE, KAY) } }] },
    } },
  { id: 'key', round: 90,
    tells: once('Рабочий требует у вагоновожатого ключ от мотора. Без ключа трамвай не поедет, и улица встанет.', 'Свод сведений, с. 77: демонстранты «отнимали у вагоновожатых ключи от электрических двигателей». Полиция пишет о часе дня, сцена стоит на утре; этот разговор — наш.', POLICE('77')),
    cast: {
      'tram-worker': { steps: [
        { t: 0, face: 'motorman', does: { act: 'talk', with: 'motorman', goal: 'Забрать ключ: тогда встанет вся линия.', note: once('Требует ключ.', 'Свод сведений, с. 77; слов источник не передаёт.', POLICE('77')) } },
        { t: 34, does: { act: 'hand', holds: 'none', with: 'motorman', note: once('Протянул руку и ждёт.', 'Свод сведений, с. 77; жест — наш.', POLICE('77')) } },
        { t: 54, by: [[32.8, 0.2]], face: [46, 2.5], does: { act: 'signal', at: [46, 2.5], note: ours('Машет колонне: путь свободен.', HERE, POLICE('77')) } },
        { t: 72, by: [[31.6, -0.6]], face: 'motorman', does: { act: 'listen', with: 'motorman', note: ours('Возвращается. Вожатый всё ещё у вагона.', HERE, POLICE('77')) } }] },
      motorman: { steps: [
        { t: 0, face: 'tram-worker', does: { act: 'listen', with: 'tram-worker', note: ours('Слушает и не выпускает ключ.', HERE, POLICE('77')) } },
        { t: 20, does: { act: 'talk', with: 'tram-worker', goal: 'Не остаться виноватым перед начальством.', note: ours('Возражает: с него спросят.', 'Что отвечали вожатые, полиция не пишет: это наше.', POLICE('77')) } },
        { t: 38, does: { act: 'hand', holds: 'none', with: 'tram-worker', note: once('Отдаёт ключ.', 'Свод сведений, с. 77: ключи «отнимали»; здесь его отдают, это наше.', POLICE('77')) } },
        { t: 54, face: [24, -1.6], does: { act: 'wait', note: ours('Смотрит на свой вагон.', HERE, POLICE('77')) } }] },
    } },
  { id: 'counter', round: 86,
    tells: once('В булочной весь хлеб распродан. Покупательница не верит и показывает на полку: а это кому?', '«Весь хлеб распродан» — так 23 февраля ответили в булочной Филиппова на Петербургской стороне (Свод сведений, с. 83). Ковриги на полке и спор — наши.', POLICE('83')),
    cast: {
      'buyer-1': { steps: [
        { t: 0, face: 'baker', does: { act: 'argue', with: 'baker', note: ours('Спорит: она стояла с ночи.', HERE, POLICE('77')) } },
        { t: 22, by: [[-3.4, -11.5]], face: [-4.3, -16.3], does: { act: 'point', at: [-4.3, -16.3], note: ours('Показывает на полку.', HERE, POLICE('336')) } },
        { t: 46, does: { act: 'listen', with: 'baker', note: ours('Слушает, для кого оставлено.', HERE, POLICE('336')) } },
        { t: 64, by: [[-1.6, -11.5]], face: 'baker', does: { act: 'wait', note: ours('Не уходит. Вдруг привезут ещё.', HERE, POLICE('77')) } }] },
      baker: { steps: [
        { t: 0, face: 'buyer-1', does: 0 },
        { t: 24, face: [-3.4, -11.5], does: { act: 'listen', with: 'buyer-1', note: ours('Оборачивается на полку.', HERE, POLICE('83')) } },
        { t: 40, does: { act: 'talk', with: 'buyer-1', says: '«Весь хлеб распродан».', note: once('Повторяет одно и то же.', 'Слова — из полицейского свода, с. 83, о булочной Филиппова; здесь их говорит наш булочник.', POLICE('83')) } },
        { t: 64, face: 'buyer-2', does: 0 }] },
      'buyer-2': { steps: [
        { t: 0, does: 0 },
        { t: 26, face: [-3.4, -11.5], does: { act: 'listen', with: 'buyer-1', note: ours('Перестала считать марки: слушает.', HERE, POLICE('83')) } },
        { t: 58, does: 0 }] },
    } },
] };

const SUKH = (pages: string) => at('sukhanov1919', `с. ${pages}`), SHUL = (pages: string) => at('shulgin1925', `с. ${pages}`);

const tauride: Tales = { stories: [
  { id: 'take-it', round: 104,
    tells: once('Родзянко не решается: взять власть или умыть руки? Монархист Шульгин отвечает: берите.', 'Разговор — Шульгин, с. 120—121; это его память, восемь лет спустя. Он был раньше полуночи, до слов Милюкова; место у стола — наше.', SHUL('120—121')),
    cast: {
      rodzianko: { steps: [
        { t: 0, face: 'shulgin', does: { act: 'talk', with: 'shulgin', says: '«Как же быть? Отойти в сторону? Умыть руки? Оставить Россию без правительства?»', note: once('Спрашивает и сам не знает ответа.', 'Шульгин, с. 121.', SHUL('121')) } },
        { t: 24, does: { act: 'listen', with: 'shulgin', note: once('Слушает Шульгина.', 'Шульгин, с. 121; поза наша.', SHUL('121')) } },
        { t: 48, does: { act: 'talk', with: 'shulgin', says: '«Сбежали... Никого нет... Кончено!..»', note: once('Отвечает, где министры.', 'Шульгин, с. 121.', SHUL('121')) } },
        { t: 66, does: { act: 'listen', with: 'shulgin', goal: 'Решиться: дальше ждать нельзя.', note: once('Молчит и думает.', 'Он «просил несколько минут на размышление» — Суханов, с. 106; молчание здесь — наше.', SUKH('106')) } }] },
      shulgin: { steps: [
        { t: 0, face: 'rodzianko', does: { act: 'listen', with: 'rodzianko', note: once('Слушает председателя.', 'Шульгин, с. 121.', SHUL('121')) } },
        { t: 24, does: { act: 'talk', with: 'rodzianko', says: '«Берите, как верноподданный... Берите, потому что держава Российская не может быть без власти...»', note: once('Отвечает «совершенно неожиданно для самого себя».', 'Шульгин, с. 121.', SHUL('121')) } },
        { t: 48, does: { act: 'listen', with: 'rodzianko', note: once('Слушает: министров не найти.', 'Шульгин, с. 121.', SHUL('121')) } },
        { t: 64, does: { act: 'argue', with: 'rodzianko', says: '«Если мы не подберем власть, то подберут другие».', note: once('Злится и торопит.', '«Я вдруг разозлился» — Шульгин, с. 121.', SHUL('121')) } },
        { t: 88, does: { act: 'wait', with: 'rodzianko', note: ours('Ждёт решения.', HERE, SHUL('121')) } }] },
    } },
  { id: 'power', round: 112,
    tells: once('У Суханова звонит телефон: ещё один полк перешёл к народу. Тут же входит Милюков и говорит, что власть взята.', 'Суханов, с. 107: «Было около полуночи. На столе зазвонил телефон». Слова — его запись; где кто стоял, — наше.', SUKH('107')),
    cast: {
      sukhanov: { pose: 'write', steps: [
        { t: 0, does: { act: 'write', holds: 'pen', goal: 'Закончить воззвание Совета, пока дорога минута.', note: once('Пишет воззвание Совета.', 'Суханов, с. 107: «Мы работали минут 15».', SUKH('107')) } },
        { t: 20, does: { act: 'phone', holds: 'receiver', note: once('Берёт трубку: ищут Милюкова. Преображенский полк «в полном составе присоединяется к народу».', 'Суханов, с. 107.', SUKH('107')) } },
        { t: 58, does: { act: 'listen', with: 'milyukov', mind: '«Я почувствовал, как корабль революции, бросаемый в эти часы шквалом… поставил паруса, приобрел устойчивость».', note: once('Не спрашивает, кто это «мы».', 'Суханов, с. 107: «Я не спрашивал, кто это — „мы“».', SUKH('107')) } },
        { t: 86, does: { act: 'write', holds: 'pen', note: ours('Снова пишет: теперь известно, кому писать.', HERE, SUKH('107')) } }] },
      milyukov: { pose: 'stand', turn: 0, steps: [
        { t: 0, face: [-49.6, -18.3], does: { act: 'listen', at: [-49.6, -18.3], note: ours('Ждёт последнего слова у стола Комитета.', 'Откуда он вышел, пишет Суханов (с. 107): «из кабинета Родзянки»; ожидание — наше.', SUKH('107')) } },
        { t: 42, by: [[-41.4, -19.8], [-39.2, -19.5], [-36.5, -20.1]], face: 'sukhanov', does: { act: 'talk', with: 'sukhanov', says: '«Состоялось решение, — мы берем власть...»', note: once('Говорит торжественно, со «сдерживаемой улыбкой на губах».', 'Суханов, с. 107.', SUKH('107')) } },
        { t: 80, by: [[-39.2, -19.5], [-41.4, -19.8], [-42.6, -20.2]], face: [-49.6, -18.3], does: 0 }] },
      steklov: { steps: [
        { t: 0, face: 'sukhanov', does: { act: 'talk', with: 'sukhanov', goal: 'Найти слова, на которых сойдутся все.', note: once('Диктует.', 'Комиссия составляла воззвание вместе — Суханов, с. 102, 107; кто диктовал, не сказано.', SUKH('102, 107')) } },
        { t: 20, does: { act: 'wait', with: 'sukhanov', note: ours('Замолчал: телефон.', HERE, SUKH('107')) } },
        { t: 54, face: [-36.5, -20.1], does: { act: 'listen', with: 'milyukov', note: ours('Обернулся на Милюкова.', HERE, SUKH('107')) } },
        { t: 88, face: 'sukhanov', does: 0 }] },
    } },
  { id: 'semenovtsy', round: 96,
    tells: once('Солдат прорвался мимо стражи у дверей и кричит на весь зал: Семёновский полк с народом!', 'Суханов, с. 101. В 1905 году этот полк подавлял восстание в Москве, и зал это помнил — там же. Винтовку над головой фигура не передаёт.', SUKH('101')),
    cast: {
      semenovets: { at: [31.9, -18.4], steps: [
        { t: 0, face: [40, -18.3], does: { act: 'look-out', at: [44, -18.3], note: ours('Смотрит от дверей: пустят ли?', HERE, SUKH('101')) } },
        { t: 12, by: [[33.6, -18.5], [36.6, -18.9]], face: [44, -18.3], does: { act: 'shout', at: [44, -18.3], says: '«Товарищи и братья, я принес вам братский привет от всех нижних чинов в полном составе лейб-гвардии Семеновского полка».', note: once('Не просит слова: «захлебываясь и задыхаясь», кричит.', 'Суханов, с. 101.', SUKH('101')) } },
        { t: 36, does: { act: 'shout', at: [44, -18.3], says: '«Мы все до единого постановили присоединиться к народу».', note: once('Кричит главное.', 'Суханов, с. 101.', SUKH('101')) } },
        { t: 58, does: { act: 'bow', at: [44, -18.3], note: ours('Кланяется залу. Он сказал всё, что ему велели.', HERE, SUKH('101')) } },
        { t: 72, by: [[33.6, -18.5], [31.9, -18.4]], face: [44, -18.3], does: 0 }] },
      'rabochiy-a': { steps: [
        { t: 0, face: 'unter', does: { act: 'talk', with: 'unter', note: once('Говорит с унтером через стол.', '«Рабочие делегаты оживленно разговаривали» — Суханов, с. 93; с кем, не сказано.', SUKH('93')) } },
        { t: 14, face: [36.6, -18.9], does: { act: 'listen', with: 'semenovets', note: ours('Оборачивается на крик.', HERE, SUKH('101')) } },
        { t: 50, does: { act: 'applaud', with: 'semenovets', note: once('Рукоплещет.', '«Сопровождаемую гулом рукоплесканий» — Суханов, с. 101.', SUKH('101')) } },
        { t: 74, face: 'unter', does: 0 }] },
      'rabochiy-b': { steps: [
        { t: 0, does: 0 },
        { t: 14, face: [36.6, -18.9], does: { act: 'listen', with: 'semenovets', note: ours('Отступил, чтобы дать ему дорогу.', HERE, SUKH('101')) } },
        { t: 52, does: { act: 'applaud', with: 'semenovets', note: once('Рукоплещет вместе со всеми.', 'Суханов, с. 101.', SUKH('101')) } },
        { t: 72, does: 0 }] },
    } },
  { id: 'flour', round: 84,
    tells: once('Солдат тащит мешок муки мимо часового и радуется. Часовой не отвечает ни слова.', 'Суханов, с. 103: солдат нёс ящик и крикнул про крупчатку; часовые у мешков стояли, не обнаруживая «никакого признака понимания». Мешок на плече и путь — наши.', SUKH('103')),
    cast: {
      nosilshik: { at: [-8.6, -20.6], steps: [
        { t: 0, face: [-3.4, -23.4], does: { act: 'look-out', at: [-3.4, -23.4], note: ours('Ищет, куда нести.', HERE, SUKH('103')) } },
        { t: 9, by: [[-6.2, -22.2], [-4.7, -23.4]], face: 'chasovoy', does: { act: 'talk', with: 'chasovoy', says: '«Вон она, появилась, крупчатка-то!»', note: once('Кричит весело.', 'Суханов, с. 103; кричал он в толпу, а не часовому.', SUKH('103')) } },
        { t: 34, does: { act: 'wait', with: 'chasovoy', note: ours('Ждёт, что тот хоть улыбнётся.', HERE, SUKH('103')) } },
        { t: 50, by: [[-6.2, -22.2], [-8.6, -20.6]], face: [-20, -17], does: { act: 'talk', at: [-20, -17], note: ours('Кричит своим то же самое.', HERE, SUKH('103')) } }] },
      chasovoy: { steps: [
        { t: 0, does: 0 },
        { t: 16, does: { act: 'stand-guard', note: once('Стоит, как стоял при царе. «Кому именно и почему именно они повинуются?» — думает Суханов, проходя мимо.', 'Суханов, с. 103.', SUKH('103')) } },
        { t: 50, does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'vyborg-bread-1917': bread, 'tauride-february-1917': tauride };

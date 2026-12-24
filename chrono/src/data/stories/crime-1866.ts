/* data/stories/crime-1866.ts — small stories out of «Crime and Punishment» on the embankment by Stolyarny lane and in the drinking-house (BOARD H-34; core/stories.ts lays them on the figures).

   What was read: Ф. М. Достоевский, Полное собрание сочинений, изд. 6-е, т. 6 (СПб., 1904), с. 5–7 (the way out into the heat, the drunken man in the cart) and с. 12–15
   (Marmeladov, the keeper, the two in the corner), in the text of the archive.org copy; the spelling here is today's.
   Those who play are people of the novel, not of history, and every card says so (`fiction`). Where each stood, and the gestures the novel does not name, are ours. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const BOOK = 'романа Ф. М. Достоевского «Преступление и наказание» (1866)';
const HERO = 'Литературный герой, а не историческое лицо; лицо своё, ни с кого не списано. ';
const PSS = (pages: string) => at('pss1904', `т. 6, с. ${pages}`), HERE = 'Место и жест — наши.';

const youth: Figure = { id: 'molodoy-chelovek', space: 'street', fiction: BOOK, dress: 'frockcoat-19c', pose: 'stand', at: [-21.6, 9.4], turn: 170, palette: [0x4a4234, 0x3c3a34, 0x9a917c], height: 1.78, years: 23,
  wears: { hat: 'tophat', hatColor: 0x6b4a2c },
  note: once('Молодой человек вышел из своей каморки. Второй день он почти ничего не ел.', HERO + 'По роману — «темнорус, ростом выше среднего, тонок и строен», одет в лохмотья; шляпа «вся уже изношенная, совсем рыжая… без полей». Поля фигура передаёт не точно.', PSS('6—7')) };
const drunk: Figure = { id: 'pyanyi-v-telege', space: 'street', fiction: BOOK, dress: 'peasant-19c', pose: 'stand', at: [-30.3, 23.4], depth: -0.86, turn: 40, palette: [0x7a3a2c, 0x3e3a36, 0x8a7a5c], height: 1.7, years: 39,
  wears: { coat: 'poddyovka', color: 0x4e4234, hat: 'bare', feet: 'boots' },
  note: once('Пьяный в огромной пустой телеге. Куда его везут, неизвестно.', HERO + '«Неизвестно почему и куда провозили в это время по улице». В романе телега едет, здесь стоит; возчика роман не называет.', PSS('7')) };

const crime: Tales = { people: [youth, drunk], stories: [
  { id: 'hat', round: 92,
    tells: once('Пьяный из телеги кричит на всю улицу: «Немецкий шляпник!» Молодой человек хватается за шляпу. Он испугался, что его запомнят.', 'Роман, ч. I, гл. I. Телега в романе проезжает мимо, здесь стоит; место — наше.', PSS('7')),
    cast: {
      'molodoy-chelovek': { steps: [
        { t: 0, does: { act: 'look-out', at: [-20, 18], goal: 'Пройти незамеченным.', mind: '«На какое дело хочу покуситься и в то же время каких пустяков боюсь!»', note: once('Медлит в переулке, будто в нерешимости.', 'Роман, ч. I, гл. I.', PSS('5—6')) } },
        { t: 12, by: [[-22.4, 13.2], [-24.6, 16.6]], face: 'pyanyi-v-telege' },
        { t: 22, does: { act: 'dress', holds: 'none', mind: '«Я так и знал! Я так и думал! Это уж всего сквернее!»', note: once('Остановился и судорожно схватился за шляпу.', 'Роман, ч. I, гл. I.', PSS('7')) } },
        { t: 40, face: [-20, 24], does: { act: 'talk', at: [-20, 24], says: '«Слишком приметная шляпа... Смешная, потому и приметная...»', note: once('Бормочет про себя.', 'Роман, ч. I, гл. I.', PSS('7')) } },
        { t: 58, does: { act: 'wait', mind: '«Мелочи, мелочи главное!..»', note: once('Стоит и считает: до того дома ровно семьсот тридцать шагов.', 'Роман, ч. I, гл. I.', PSS('7')) } },
        { t: 74, by: [[-22.4, 13.2], [-21.6, 9.4]] }] },
      'pyanyi-v-telege': { steps: [
        { t: 0, does: { act: 'sing', note: ours('Едет и поёт себе под нос.', 'В романе он только кричит; песня — наша.', PSS('7')) } },
        { t: 19, face: [-24.6, 16.6], does: { act: 'point', with: 'molodoy-chelovek', says: '«Эй ты, немецкий шляпник!»', note: once('Орёт во всё горло и показывает рукой.', 'Роман, ч. I, гл. I.', PSS('7')) } },
        { t: 36, does: { act: 'listen', with: 'molodoy-chelovek', note: ours('Смотрит, что тот ответит. Никто не отвечает.', HERE, PSS('7')) } },
        { t: 52, face: [-20, 24], does: 0 }] },
    } },
  { id: 'jester', round: 108,
    tells: once('Мармеладов заговаривает с незнакомцем. Хозяин и мальчишки смеются: они слышали это много раз.', 'Роман, ч. I, гл. II: «Очевидно, Мармеладов был здесь давно известен». Незнакомец в сцене — вы.', PSS('14—15')),
    cast: {
      'rasp-chinovnik': { pose: 'sit', steps: [
        { t: 0, does: { act: 'talk', at: [185.35, -30.9], says: '«А осмелюсь ли, милостивый государь мой, обратиться к вам с разговором приличным?»', note: once('Решился: говорит громко и твёрдо.', 'Роман, ч. I, гл. II.', PSS('14')) } },
        { t: 18, does: { act: 'talk', at: [185.35, -30.9], says: '«Бедность не порок, это истина… Но нищета, милостивый государь, нищета — порок-с».', note: once('Говорит почти торжественно.', 'Роман, ч. I, гл. II.', PSS('14')) } },
        { t: 40, does: { act: 'drink', holds: 'glass', note: once('Налил стаканчик, выпил и задумался.', 'Роман, ч. I, гл. II.', PSS('15')) } },
        { t: 58, does: { act: 'talk', at: [185.35, -30.9], says: '«Для чего не служу? А разве сердце у меня не болит о том, что я пресмыкаюсь втуне?»', note: once('Отвечает не хозяину, а незнакомцу.', 'Роман, ч. I, гл. II.', PSS('15')) } },
        { t: 82, does: 0 }] },
      'rasp-owner': { steps: [
        { t: 0, does: { act: 'look-out', at: [187.4, -32.6], goal: 'Послушать «забавника».', note: once('Сошёл из верхней комнаты нарочно.', 'Роман, ч. I, гл. II.', PSS('15')) } },
        { t: 46, does: { act: 'talk', with: 'rasp-chinovnik', says: '«Забавник! А для ча не работаешь, для ча не служите, коли чиновник?»', note: once('Спрашивает громко, на всю комнату.', 'Роман, ч. I, гл. II.', PSS('15')) } },
        { t: 60, does: { act: 'listen', with: 'rasp-chinovnik', note: once('Слушает «лениво, но важно позевывая».', 'Роман, ч. I, гл. II.', PSS('15')) } }] },
      'rasp-boy': { steps: [
        { t: 0, does: 0 },
        { t: 24, face: 'rasp-chinovnik', does: { act: 'listen', with: 'rasp-chinovnik', note: once('Хихикает за стойкой.', 'Роман, ч. I, гл. II.', PSS('15')) } },
        { t: 74, does: 0 }] },
    } },
  { id: 'podyacheskaya', round: 86,
    tells: once('Пьяный в сибирке просыпается, поёт полкуплета и снова роняет голову. Приятель смотрит враждебно.', 'Роман, ч. I, гл. I: «Никто не разделял его счастия».', PSS('12')),
    cast: {
      'rasp-sibirka': { pose: 'sit', steps: [
        { t: 0, does: 0 },
        { t: 24, does: { act: 'sing', says: '«Целый год жену ласкал, цел-лый год же-ну лас-кал...»', note: once('Поёт со сна и прищёлкивает пальцами.', 'Роман, ч. I, гл. I.', PSS('12')) } },
        { t: 40, does: { act: 'doze', note: once('Уснул посреди строки.', 'Роман, ч. I, гл. I.', PSS('12')) } },
        { t: 56, does: { act: 'sing', says: '«По Подьяческой пошел, свою прежнюю нашел...»', note: once('Проснулся и вспомнил другую песню.', 'Роман, ч. I, гл. I.', PSS('12')) } },
        { t: 72, does: 0 }] },
      'rasp-meshchanin': { pose: 'sit', steps: [
        { t: 0, does: 1 },
        { t: 26, does: { act: 'listen', with: 'rasp-sibirka', note: once('Смотрит на эти взрывы «враждебно и с недоверчивостью».', 'Роман, ч. I, гл. I.', PSS('12')) } },
        { t: 74, does: 1 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'dostoevsky-1866': crime };

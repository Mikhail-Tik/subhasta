/* data/stories/duma-1906.ts — small stories of 27 April (10 May) 1906 in the Tauride palace, the first sitting of the State Duma (BOARD H-42; core/stories.ts lays them on the figures).

   What was read: С. М. Проппер, «Первая Государственная Дума» (1907), с. 16—21 (the text as recognised, pp. 17, 19, 20 checked on the sheets): the hours of the day, the speech of Petrunkevich in full, how the
   Duma rose; А. В. Тыркова-Вильямс, «На путях к свободе» (1990), с. 278—279: he spoke from his place, and the word was the one «which was on everyone's lips»; М. М. Могилянский (1907), с. 5.
   The hour of the scene is a little earlier: the ballots are still being gathered. What follows them stands here as its own story, and says so. */
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const P = (pages: string) => at('propper1907', `с. ${pages}`), T = (pages: string) => at('tyrkova1990', `с. ${pages}`), K = (pages: string) => at('kokovtsov1933', `т. I, с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.';
/* the tribune, where the president has just gone up */
const TRIBUNE: [number, number] = [0, -8.6];

const clap = (who: string, tears = false) => tears
  ? { act: 'weep' as const, note: once('На глазах слёзы.', `«У многих на глазах были слезы» — Проппер, с. 20. Кто плакал, он не пишет: ${who} — наш выбор.`, P('20')) }
  : { act: 'applaud' as const, note: once('Встал и хлопает вместе со всеми.', `«Вся Дума, как один человек, поднялась с мест» — Проппер, с. 20. ${HERE}`, P('20')) };

export const duma: Tales = { stories: [
  { id: 'amnesty', round: 150,
    tells: once('Первое слово первой Думы — об амнистии. Петрункевич говорит с места, и весь зал встаёт.', 'Речь и зал — Проппер, с. 20; «на трибуну не поднялся, говорил с места» — Тыркова-Вильямс, с. 278. Это было чуть позже, сразу после выбора председателя; кто как встал — наше.', P('20'), T('278—279')),
    /* the whole hall, as one man */
    all: [{ space: 'zal', from: 74, to: 119, low: 'up', act: 'applaud', note: once('Вся Дума поднялась с мест и рукоплещет.', '«Вся Дума, как один человек, поднялась с мест, аплодируя еще раз оратору… Это была одна из тех минут, которые не забываются никогда» — Проппер, с. 20.', P('20')) }],
    cast: {
      petrunkevich: { pose: 'sit', steps: [
        { t: 0, does: { act: 'wait', goal: 'Сказать первое слово так, чтобы его услышала вся страна.', note: once('Сидит и ждёт, пока председатель взойдёт на трибуну.', `Проппер, с. 20. ${HERE}`, P('20')) } },
        { t: 8, low: 'up', face: TRIBUNE, does: { act: 'wait', note: once('Поднимается с места.', '«С места поднялся депутат И. И. Петрункевич» — Проппер, с. 20.', P('20')) } },
        { t: 20, does: { act: 'argue', holds: 'none', says: '«Долг чести, долг совести повелевает нам, чтобы первое наше свободное слово было посвящено пожертвовавшим собою освобождению родины».', note: once('Говорит взволнованно и горячо.', 'Слова — Проппер, с. 20; «взволнованные, горячие слова» — Тыркова-Вильямс, с. 278—279.', P('20'), T('278—279')) } },
        { t: 38, does: { act: 'argue', holds: 'none', says: '«Тюрьмы переполнены. Тысячи рук протягиваются к нам с надеждою и мольбою».', note: once('Продолжает.', 'Проппер, с. 20.', P('20')) } },
        { t: 54, does: { act: 'argue', holds: 'none', says: '«Свободная Россия требует освобождения всех пострадавших».', note: once('Заканчивает.', 'Проппер, с. 20.', P('20')) } },
        { t: 72, low: 'sit', does: { act: 'wait', note: once('Садится: теперь встаёт весь зал.', '«Когда И. И. Петрункевич сел, вся Дума… поднялась с мест, аплодируя еще раз оратору» — Проппер, с. 20.', P('20')) } }] },
      muromtsev: { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Слушает соседа. Здесь он ещё сидит в первом ряду, хотя уже избран.', 'В этой сцене записки ещё собирают; к этим словам он был на трибуне (Проппер, с. 20): условность.', P('20')) } },
        { t: 76, low: 'up', does: clap('он') },
        { t: 122, low: 'sit', does: 0 }] },
      'deputy-frock': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Закрыл книгу и слушает.', HERE, P('20')) } },
        { t: 75, low: 'up', does: clap('он') },
        { t: 119, low: 'sit', does: { act: 'read', note: ours('Снова открывает Основные законы.', HERE, P('20')) } }] },
      'peasant-a': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Отложил записку и слушает.', HERE, P('20')) } },
        { t: 78, low: 'up', does: clap('этот крестьянин', true) },
        { t: 100, does: { act: 'cross-self', note: ours('Крестится.', HERE, P('20')) } },
        { t: 116, low: 'sit', does: 0 }] },
      'peasant-b': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Слушает, не шевелясь.', HERE, P('20')) } },
        { t: 80, low: 'up', does: clap('он') },
        { t: 124, low: 'sit', does: 0 }] },
      'priest-a': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Слушает.', HERE, K('173—174')) } },
        { t: 77, low: 'up', does: { act: 'pray', note: ours('Встал и молится.', 'Вся Дума поднялась — Проппер, с. 20; что священник молился, — наше.', P('20')) } },
        { t: 126, low: 'sit', does: 0 }] },
      'worker-b': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Подался вперёд: у него свои сидят в тюрьме.', `«Тюрьмы переполнены» — Проппер, с. 20. Его судьба — наше допущение.`, P('20')) } },
        { t: 74, low: 'up', does: clap('он') },
        { t: 128, low: 'sit', does: 0 }] },
      onipko: { steps: [
        { t: 0, does: { act: 'listen', with: 'petrunkevich', note: ours('Стоит в проходе и слушает.', HERE, K('173')) } },
        { t: 74, does: { act: 'shout', at: TRIBUNE, note: ours('Кричит вместе с залом.', '«Громом аплодисментов» — Проппер, с. 20; крик — наш.', P('20')) } },
        { t: 96, does: { act: 'applaud', note: once('Хлопает.', 'Проппер, с. 20.', P('20')) } },
        { t: 122, does: 0 }] },
    } },
  { id: 'gallery', round: 116,
    tells: ours('На хорах тесно. Девушка ищет внизу своего депутата, студент знает всех по именам, а Короленко всё записывает.', 'Короленко среди печати — Могилянский, с. 5; хоры, где для публики «несколько десятков мест», — Проппер, с. 17. Разговор и жесты — наши.', at('mog1907', 'с. 5'), P('17')),
    cast: {
      korolenko: { pose: 'sit', steps: [
        { t: 0, does: { act: 'write', holds: 'pen', goal: 'Записать этот день, пока он не стал историей.', note: ours('Пишет.', 'Он был здесь среди печати (Могилянский, с. 5); что писал — наше.', at('mog1907', 'с. 5')) } },
        { t: 44, low: 'up', does: { act: 'look-out', at: [0, 8.4], note: ours('Привстал: снизу зашумели.', HERE, at('mog1907', 'с. 5')) } },
        { t: 72, low: 'sit', does: 0 }] },
      student: { steps: [
        { t: 0, does: { act: 'point', at: [0, 8.4], note: ours('Показывает вниз и называет имена.', HERE, P('17')) } },
        { t: 24, does: { act: 'talk', with: 'kursistka', note: ours('Объясняет, кто за что стоит.', HERE, P('17')) } },
        { t: 60, does: { act: 'look-out', at: [0, 8.4], note: ours('Смотрит вниз.', HERE, P('17')) } },
        { t: 90, does: { act: 'applaud', note: ours('Хлопает: внизу хлопают тоже.', HERE, P('20')) } }] },
      kursistka: { steps: [
        { t: 0, does: { act: 'look-out', at: [-4, 8.4], note: ours('Ищет своего депутата среди сотен голов.', HERE, P('17')) } },
        { t: 28, does: { act: 'listen', with: 'student', note: ours('Слушает студента.', HERE, P('17')) } },
        { t: 58, does: { act: 'weep', note: ours('Украдкой вытирает глаза.', '«У многих на глазах были слезы» — о депутатах (Проппер, с. 20); здесь — наше.', P('20')) } },
        { t: 88, does: { act: 'applaud', note: ours('Хлопает.', HERE, P('20')) } }] },
    } },
  { id: 'gate', round: 110,
    tells: once('«Амнистия!» — кричит улица каждому депутату. Городовые едва держат узкий проход.', 'Крики «ура!», «амнистия!» и конные городовые — Проппер, с. 16; кто из этих людей кричал, — наше.', P('16')),
    cast: {
      rabochiy: { steps: [
        { t: 0, does: { act: 'look-out', at: [0, -100], note: ours('Ждёт следующего депутата.', HERE, P('16')) } },
        { t: 18, does: { act: 'shout', at: [0, -100], says: '«Амнистия!»', note: once('Кричит депутату.', 'Крик — Проппер, с. 16.', P('16')) } },
        { t: 44, does: { act: 'talk', with: 'zemets', note: ours('Говорит со стариком в цилиндре: завод сегодня стоит.', 'Большинство заводов не работало — Тыркова-Вильямс, с. 263. Разговор наш.', T('263')) } },
        { t: 80, does: 0 }] },
      zemets: { steps: [
        { t: 0, does: { act: 'wait', note: ours('Стоит, опираясь на всё, что помнит.', HERE, P('16')) } },
        { t: 20, bare: true, does: { act: 'wait', note: ours('Снял цилиндр перед депутатом.', 'Публика «восторженно приветствовала их» — Проппер, с. 16; жест наш.', P('16')) } },
        { t: 44, does: { act: 'listen', with: 'rabochiy', note: ours('Слушает рабочего.', HERE, P('16')) } },
        { t: 82, does: 0 }] },
      khroniker: { steps: [
        { t: 0, does: { act: 'write', holds: 'pen', note: ours('Записывает крики.', HERE, P('16')) } },
        { t: 30, does: { act: 'look-out', at: [0, -110], note: ours('Вытягивает шею.', HERE, P('16')) } },
        { t: 56, does: { act: 'write', holds: 'pen', note: ours('Пишет дальше.', HERE, P('16')) } }] },
      advokat: { steps: [
        { t: 0, does: { act: 'look-out', at: [0, -100], note: ours('Высматривает знакомых.', HERE, P('16')) } },
        { t: 19, does: { act: 'shout', at: [0, -100], says: '«Ура!»', note: once('Кричит.', 'Крик — Проппер, с. 16.', P('16')) } },
        { t: 40, does: { act: 'talk', with: 'baryshnya', note: ours('Называет даме имя прошедшего.', HERE, P('16')) } },
        { t: 76, does: 0 }] },
      baryshnya: { steps: [
        { t: 0, does: { act: 'look-out', at: [0, -100], note: ours('Смотрит на проход.', HERE, P('16')) } },
        { t: 20, does: { act: 'applaud', note: ours('Хлопает.', HERE, P('16')) } },
        { t: 42, does: { act: 'listen', with: 'advokat', note: ours('Слушает.', HERE, P('16')) } },
        { t: 78, does: 0 }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'tauride-duma-1906': duma };

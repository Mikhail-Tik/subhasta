import type { Thing } from './thing';

const history = { id: 'kak-shla-vest', name: 'Как быстро шла весть', why: 'Сменные лошади помогали гонцу ехать дальше.' };
const speed = { id: 'skorost-i-put', name: 'Скорость и путь', why: 'Сравни, сколько конь пройдёт за минуту разным ходом.' };
const map = { id: 'doroga-i-rasstoyanie', name: 'Дорога и расстояние', why: 'От какой точки считали вёрсты до Можайска?' };

export const kon: Thing = {
  id: 'kon', name: 'Конь', kind: 'Темп конницы по справочнику 1911 года',
  must: {
    figures: [
      { value: '100', unit: 'м/мин', means: 'Шагом', src: 'gaits' },
      { value: '175', unit: 'м/мин', means: 'Рысью', src: 'gaits' },
      { value: '400', unit: 'м/мин', means: 'Галопом', src: 'gaits' },
      { value: 'до 4', unit: 'вёрст', means: 'Конница шла галопом подряд', src: 'distance' },
    ],
    lines: [
      { what: 'До Можайска', is: '7 вёрст от села Бородино', src: 'road' },
      { what: 'На долгом пути', is: 'меняли ход, берегли коня', src: 'distance' },
      { what: 'На подставе', is: 'ждал свежий конь', src: 'relay' },
    ],
  },
  more: [
    { title: 'Зачем сбавлять ход', text: 'За минуту галопом конь может покрыть столько же, сколько за четыре минуты шагом. Долго ли он так выдержит? Военные приводили пример пробега конницы до четырёх вёрст галопом подряд. У каждого коня свой запас сил.', src: ['gaits', 'distance'], to: speed },
    { title: 'Откуда семь вёрст', text: 'Отсчёт в описании Бородинского сражения начинается у села Бородино. Лагерь мог стоять в другом месте. Путь всадника здесь показан в реконструкции, время поездки сокращено.', src: ['road'], to: map },
    { title: 'Подстава для гонца', text: 'Представь, что лошадей заранее расставили вдоль дороги. На месте смены ты отдаёшь уставшего коня и берёшь свежего. Подставой называли и сменных лошадей, и место, где они ждали.', src: ['relay'] },
    { title: 'Кто вёз письмо', text: 'Гонец мог передать весть на словах или доставить письмо. Для особо важных бумаг в России была служба военных курьеров, фельдъегерей. На почтовых станциях держали сменных лошадей. Где именно менял коня наш гонец, мы не знаем.', src: ['post', 'courier', 'stations'], to: history },
    { title: 'Откуда известен темп', text: 'Военная энциклопедия в 1911 году привела рекомендуемые скорости конницы. По ним удобно сравнить три хода. С какой скоростью ехал конкретный человек в 1812 году, эти цифры не говорят.', src: ['gaits', 'road'] },
  ],
  near: [history, speed, map],
  sources: {
    gaits: { name: 'Военная энциклопедия, «Аллюр», с. 342', url: 'https://archive.org/details/voennajaentsiklopedijaspb19111915t41/page/n33/mode/1up' },
    distance: { name: '«Аллюр», с. 343', url: 'https://archive.org/details/voennajaentsiklopedijaspb19111915t41/page/n34/mode/1up' },
    road: { name: 'Военная энциклопедия, «Бородино», с. 19', url: 'https://archive.org/details/voennajaentsiklopedijaspb19111915t29/page/n28/mode/1up' },
    relay: { name: 'Даль, «Подставлять», т. III, с. 210', url: 'https://archive.org/details/tolkovyjslovarzhivogovelikorusskogojazy85/page/n217/mode/1up' },
    post: { name: 'Брокгауз и Ефрон, «Почта», с. 792', url: 'https://archive.org/details/entsiklopedicheskijslovart24apoljarn98/page/n345/mode/1up' },
    stations: { name: '«Почта», с. 818', url: 'https://archive.org/details/entsiklopedicheskijslovart24apoljarn98/page/n373/mode/1up' },
    courier: { name: 'Брокгауз и Ефрон, «Фельдъегерский корпус», с. 444', url: 'https://archive.org/details/entsiklopedicheskijslovart35usinskij73/page/n459/mode/1up' },
  },
};

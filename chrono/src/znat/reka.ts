import type { Thing } from './thing';

const slope = { name: 'Сила тяжести на наклоне', why: 'Чем круче склон, тем сильнее тяжесть тянет воду вдоль него.', src: 'force' };
const rapids = { id: 'barka', name: 'Порог на Мсте', why: 'Даже у равнинной реки есть участки с крутым падением.', src: 'msta' };
const bread = { id: 'volochek', name: 'Вышний Волочёк', why: 'Через этот город хлеб с Волги попадал на водный путь к Петербургу.', src: 'route' };

export const reka: Thing = {
  id: 'reka', name: 'Река', kind: 'Падение и средний уклон', profile: true,
  must: {
    figures: [
      { value: '136', unit: 'м', means: 'Падение Мсты', src: 'calc' },
      { value: '0,31', unit: 'м/км', means: 'Уклон Мсты, равнинной реки', src: 'calc' },
      { value: '1838', unit: 'м', means: 'Падение Мзымты', src: 'kard' },
      { value: '20,5', unit: 'м/км', means: 'Уклон Мзымты, горной реки', src: 'kard' },
    ],
    formula: {
      text: 'Уклон = падение / длина',
      means: 'Длину измеряй вдоль русла. Числа округлены.', src: 'grade'
    },
    lines: [
      { what: 'Падение', is: 'Высота истока − высота устья', src: 'grade' },
      { what: 'Мста', is: '136 м / 445 км ≈ 0,31 м/км', src: 'calc' },
      { what: 'Мзымта', is: '1838 м / 89,6 км ≈ 20,5 м/км', src: 'kard' },
    ]
  },
  more: [
    {
      title: 'Срежет ли река поворот?',
      text: 'Подними край лотка и проведи пальцем поперёк излучины. Если вода найдёт более крутой путь, она углубит борозду. Опусти край. Когда течение слабеет, песчинки оседают.',
      src: ['erosion','gravity'], to: slope
    },
    {
      title: 'Почему Мста шумит на порогах',
      text: 'Озеро Мстино лежит примерно на высоте 152 м над морем, Ильмень на высоте 16 м. На километр в среднем приходится 31 см падения. Там, где русло за короткий путь спускается по каменным уступам, вода ускоряется. Это пороги.',
      src: ['calc','streams'], to: rapids
    },
    {
      title: 'Что нужно гидроэлектростанции',
      text: 'Мзымта вытекает из озера Кардывач и впадает в Чёрное море. Можно ли по одному уклону узнать мощность ГЭС? Вода вращает турбину, соединённую с генератором. Важны и перепад уровней у станции, и то, сколько воды проходит через турбину за секунду.',
      src: ['kard','mouth','power']
    },
    {
      title: 'Почему река петляет',
      text: 'На повороте быстрый поток часто размывает внешний берег. У внутреннего берега течение слабее, там нарастает отмель. Один берег отступает, другой выдвигается в русло. Постепенно изгиб становится круче.',
      src: ['streams','thomson']
    },
    {
      title: 'Откуда взялся светлый веер',
      text: 'Внизу вода растекается и замедляется. Песок оседает. Если у устья реки наносы накапливаются быстрее, чем их уносят волны и течения, суша выдвигается в озеро или море. Так растёт дельта. Вода обходит отмели и делится на рукава.',
      src: ['streams','erosion']
    },
    {
      title: 'Вышневолоцкий путь и хлеб Петербурга',
      text: 'С Волги суда поднимались по Тверце. Через каналы и шлюзы они выходили к Цне и Мстину. Дальше шли вниз по Мсте к Ильменю, через Волхов и Ладожский канал к Неве. В мае 1785 года в придворном журнале записали, как у Вышнего Волочка спускали барки с хлебом и железом.',
      src: ['journal','tooke'], to: bread
    },
    {
      title: 'Что увидел Джеймс Томсон',
      text: 'Летом 1876 года Томсон пустил воду по маленькому руслу в форме буквы U. Направление течения показывали нити на булавках. У дна песчинки смещались к внутреннему берегу. Наш наклонный лоток с винтом придуман для этого урока.',
      src: ['thomson']
    },
    {
      title: 'Границы опыта',
      text: 'В лотке один сорт песка и постоянная подача воды. Скорость усреднена по глубине. Время размыва сжато. В природе на течение влияют также глубина, ширина русла и неровности дна. По опыту нельзя предсказать, за сколько лет изменится настоящая река.',
      src: ['calc','erosion']
    }
  ],
  near: [slope,rapids,bread],
  sources: {
    calc: { name: 'Высоты озёр, расчёт и модель', url: 'https://github.com/Mikhail-Tik/subhasta/blob/codex/reka-na-stole/chrono/briefs/reka-na-stole/shag-1/istochniki.md' },
    msta: { name: 'БСЭ. Мста', url: 'https://www.booksite.ru/fulltext/1/001/008/078/790.htm' },
    kard: { name: 'Кавказский заповедник. Кардывач и Мзымта', url: 'https://kavkazzapoved.ru/routes/no-9-urochische-engelmanovy-polyany-ozero-kardyvach' },
    mouth: { name: 'Кавказский заповедник. Устье Мзымты', url: 'https://kavkazzapoved.ru/news/ornitologi-kavkazskogo-zapovednika-nablyudayut-prolet-ptic-v-uste-mzymty' },
    grade: { name: 'С. Эрл. Уклон русла, рис. 13.2.2', url: 'https://opentextbc.ca/physicalgeology2ed/chapter/13-2-drainage-basins/' },
    gravity: { name: 'Геологическая служба США. Течение рек', url: 'https://www.usgs.gov/special-topics/water-science-school/science/rivers-streams-and-creeks' },
    force: { name: 'OpenStax. Силы на наклонной плоскости', url: 'https://openstax.org/books/college-physics-2e/pages/5-1-friction' },
    erosion: { name: 'С. Эрл. Размыв и отложение наносов', url: 'https://opentextbc.ca/physicalgeology2ed/chapter/13-3-stream-erosion-and-deposition/' },
    streams: { name: 'С. Эрл. Русла и дельты', url: 'https://opentextbc.ca/physicalgeology2ed/chapter/13-4-stream-types/' },
    power: { name: 'Министерство энергетики США. ГЭС', url: 'https://www.energy.gov/cmei/water/how-hydropower-works' },
    thomson: { name: 'Дж. Томсон. Описание опыта, с. 101', url: 'https://archive.org/details/collectedpapersi00thomrich/page/101/mode/1up' },
    route: { name: 'БСЭ. Вышневолоцкая водная система', url: 'https://www.booksite.ru/fulltext/1/001/008/007/600.htm' },
    journal: { name: 'Камер-фурьерский журнал 1785 года, с. 307', url: 'https://archive.org/details/kamerfurerskiits00zhur/page/n310/mode/1up' },
    tooke: { name: 'У. Тук. Снабжение Петербурга, т. III, с. 599', url: 'https://archive.org/details/viewofrussianemp03tookiala/page/599/mode/1up' }
  }
};

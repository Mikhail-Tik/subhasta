import { litiy as thing } from '../znat/litiy';
import type { Metal } from './metal';

/* Lithium: the quiet one. Slate-dark and angular out of its oil, hard under the knife; its silver lasts; on the water it stays the
   piece it was, rides high and fizzes evenly until it is gone. */
export const litiy: Metal = {
  id: 'litiy', name: 'Литий', thing, pictures: 'litiy',
  look: {
    thin: [.050, .062, .090], thick: [.020, .024, .036], bare: [.060, .068, .088], thinMirror: [.060, .072, .100], bareMirror: [.50, .54, .60], rough: [.58, .30], oily: .3, drawn: .10, rubbed: .30,
    breath: [.96, .90, .78], dull: [.155, .155, .17], dullMirror: [.26, .26, .28], square: 5.2, uneven: .75,
  },
  temper: { knife: .46, sticks: 1, air: 34, melts: false, secs: 17, push: [.030, .050], drag: 1.5, loud: [.34, .05], rides: -.0001, close: 1 },
  say: { run: 'Догони его пальцем' },
  why: {
    title: 'Самый лёгкий металл',
    text: [
      'Это литий, сосед натрия сверху. Он твёрже, поэтому нож идёт туже. Тёмная корка на нём это в основном нитрид: литий соединяется даже с азотом воздуха. Голыми руками его не берут.',
      'Литий почти вдвое легче воды, поэтому плывёт высоко. Он тоже вытесняет водород, но спокойно. Тепло выделяется медленно, а плавится литий только при 180 °C, поэтому он не собирается в шарик и остаётся угловатым.',
      '2Li + 2H₂O = 2LiOH + H₂↑. В воде снова остаётся щёлочь: это та же семья.',
      '<b>Что здесь придумано.</b> Стол, лампа и порядок действий. Кусочек в сцене исчезает секунд за семнадцать, срез темнеет за полминуты, в жизни бывает по-разному. Что Менделеев показывал этот опыт в тот самый день, мы не утверждаем.',
    ],
    from: 'Свойства сверены с Королевским химическим обществом и Chemguide. Звук из настоящих записей.',
  },
};

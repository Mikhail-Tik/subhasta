import { kaliy as thing } from '../znat/kaliy';
import type { Metal } from './metal';
import { RUN } from './score';

/** Density in g/cm³ and melting point in °C from RSC (see the card).
 * Timing, forces, tint and knife resistance are a reconstruction. */
export const kalij: Metal = {
  id: 'kalij', name: 'Калий', thing, pictures: 'kalij',
  look: {
    thin: [.294, .376, .441], thick: [.252, .247, .164], bare: [.14, .162, .211],
    thinMirror: [.05, .05, .05], bareMirror: [.30, .27, .27], rough: [.46, .36], drawn: 0, rubbed: 1,
    breath: [.93, .82, .86], dull: [.067, .095, .149], dullMirror: [.46, .53, .64], patina: [.28, .76], square: 2.9, uneven: 1,
  },
  temper: {
    density: .89, melting: 63.5, reaction: RUN / 6,
    knife: 1.5, sticks: 0, air: 1.4, melts: true, secs: 6, push: [.30, .34], drag: 2.5, loud: [.55, .45], rides: .0006, close: 0,
    fire: { tint: [.74, .22, 1], screen: true, burst: true },
  },
  say: { shield: 'Опусти защитное стекло', over: 'Опусти его в воду' },
  why: {
    title: 'Почему сиреневое пламя?',
    text: [
      'Вода реагирует с калием. Тепла хватает, чтобы расплавить металл и поджечь выделившийся водород. Атомы калия в пламени придают ему сиреневый цвет.',
      'Натрий в воде тоже плавится и бежит, но обычно не вспыхивает. Калий стоит в том же столбце ниже и реагирует бурнее.',
      thing.must.formula!.text + '. Коснись подчёркнутых веществ в формуле на карточке, чтобы увидеть их в опыте. Сравнение с натрием есть в разделе «Узнать больше».',
    ],
    from: 'Реконструкция. Время реакции и потускнения среза условное. Источники — в карточке.',
  },
};

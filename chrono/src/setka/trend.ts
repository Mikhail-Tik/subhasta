/* setka/trend.ts — что меняется в семье сверху вниз. Числа и слова сверены 2 января 2027 по страницам RSC каждого элемента; строки Li, Na, K, Rb
   те же, что в карточке натрия (znat/natriy.ts). Нет числа у источника — его нет и здесь: у франция на странице оценка без опыта, она не взята. */
export interface Row { t?: string; say: string }
export interface Trend { down: string; src: string; rows: Readonly<Record<string, Row>> }
export const TRENDS: Readonly<Record<string, Trend>> = {
  gr1: { down: 'Ниже электрон дальше от ядра, и отдать его легче', src: 'rsc trend', rows: {
    litij: { t: '180,5', say: 'плывёт и шипит' }, natriy: { t: '97,8', say: 'бегает шариком' }, kalij: { t: '63,5', say: 'вспыхивает сиреневым' },
    rubidij: { t: '39,3', say: 'тонет, брызги летят' }, cezij: { t: '28,5', say: 'взрывается в воде' }, francij: { say: 'распадается за минуты' } } },
  gr3: { down: 'Сверху неметалл, под ним одни металлы', src: 'rsc', rows: {
    bor: { t: '2077', say: 'неметалл' }, alyuminij: { t: '660,3', say: 'лёгкий металл' }, gallij: { t: '29,8', say: 'тает в ладони' },
    indij: { t: '156,6', say: 'мягкий металл' }, tallij: { t: '304', say: 'металл, ядовит' } } },
  gr7: { down: 'Газ, газ, жидкость, кристалл: плавятся всё позже', src: 'rsc', rows: {
    ftor: { t: '−219,7', say: 'бледный газ' }, hlor: { t: '−101,5', say: 'жёлто-зелёный газ' }, brom: { t: '−7,2', say: 'тёмно-красная жидкость' },
    iod: { t: '113,7', say: 'чёрные кристаллы' }, astat: { say: 'распадается слишком быстро' } } },
};

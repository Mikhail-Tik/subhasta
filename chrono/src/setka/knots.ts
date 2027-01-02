/* setka/knots.ts — какой узел сетки у вещи из карточки (src/znat). Маленький и без данных сетки: его берёт карточка, а она есть в каждой сцене.
   Появилась карточка новой вещи — строка здесь, и соседи сами ведут к её узлу. */
export const KNOTS: Readonly<Record<string, string>> = { natriy: 'natriy', litiy: 'litij', kaliy: 'kalij', gallij: 'gallij', 'devi-1807': 'devi' };

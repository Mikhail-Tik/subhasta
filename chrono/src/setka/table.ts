/* setka/table.ts — короткая таблица, как в листке к экзамену: десять столбцов, одиннадцать рядов. Тот же порядок у ящика из дерева
   (tools/setka/case.py), тест сверяет их. Здесь только место, знак, номер и имя; всё остальное об элементе живёт в узлах сетки. */
export const ROWS = [
  'H . . . . . . He . .', 'Li Be B C N O F Ne . .', 'Na Mg Al Si P S Cl Ar . .', 'K Ca Sc Ti V Cr Mn Fe Co Ni', 'Cu Zn Ga Ge As Se Br Kr . .',
  'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd', 'Ag Cd In Sn Sb Te I Xe . .', 'Cs Ba La Hf Ta W Re Os Ir Pt', 'Au Hg Tl Pb Bi Po At Rn . .',
  'Fr Ra Ac Rf Db Sg Bh Hs Mt Ds', 'Rg Cn Nh Fl Mc Lv Ts Og . .',
] as const;
const NAMES = 'H Водород,He Гелий,Li Литий,Be Бериллий,B Бор,C Углерод,N Азот,O Кислород,F Фтор,Ne Неон,Na Натрий,Mg Магний,Al Алюминий,Si Кремний,P Фосфор,S Сера,Cl Хлор,Ar Аргон,K Калий,Ca Кальций,Sc Скандий,Ti Титан,V Ванадий,Cr Хром,Mn Марганец,Fe Железо,Co Кобальт,Ni Никель,Cu Медь,Zn Цинк,Ga Галлий,Ge Германий,As Мышьяк,Se Селен,Br Бром,Kr Криптон,Rb Рубидий,Sr Стронций,Y Иттрий,Zr Цирконий,Nb Ниобий,Mo Молибден,Tc Технеций,Ru Рутений,Rh Родий,Pd Палладий,Ag Серебро,Cd Кадмий,In Индий,Sn Олово,Sb Сурьма,Te Теллур,I Иод,Xe Ксенон,Cs Цезий,Ba Барий,La Лантан,Hf Гафний,Ta Тантал,W Вольфрам,Re Рений,Os Осмий,Ir Иридий,Pt Платина,Au Золото,Hg Ртуть,Tl Таллий,Pb Свинец,Bi Висмут,Po Полоний,At Астат,Rn Радон,Fr Франций,Ra Радий,Ac Актиний,Rf Резерфордий,Db Дубний,Sg Сиборгий,Bh Борий,Hs Хассий,Mt Мейтнерий,Ds Дармштадтий,Rg Рентгений,Cn Коперниций,Nh Нихоний,Fl Флеровий,Mc Московий,Lv Ливерморий,Ts Теннессин,Og Оганесон';
/* после La и после Ac в короткой таблице стоит по четырнадцать клеток: они в нижнем ярусе (yarus.ts) */
const number = (i: number): number => i + 1 + (i > 56 ? 14 : 0) + (i > 74 ? 14 : 0);

export interface Cell { sign: string; name: string; number: number; col: number; row: number; /** номер группы, 1–8 */ group: number; /** главная подгруппа */ main: boolean; period: number }
const PERIOD = [1, 2, 3, 4, 4, 5, 5, 6, 6, 7, 7];
export const CELLS: readonly Cell[] = NAMES.split(',').map((s, i) => {
  const [sign, name] = s.split(' ') as [string, string], row = ROWS.findIndex((r) => r.split(' ').includes(sign)), col = ROWS[row]!.split(' ').indexOf(sign);
  const main = row < 3 || (col < 2 ? row % 2 === 1 : row % 2 === 0 && col < 8);
  return { sign, name, number: number(i), col, row, group: Math.min(col, 7) + 1, main, period: PERIOD[row]! };
});
export const cellBy = (sign: string): Cell | undefined => CELLS.find((c) => c.sign === sign);
/** родня клетки: вся её подгруппа сверху вниз. Водород стоит один: он и не щелочной металл, и не галоген */
export const kin = (c: Cell): readonly Cell[] => (c.sign === 'H' ? [c] : CELLS.filter((x) => x.group === c.group && x.main === c.main && x.sign !== 'H').sort((a, b) => a.number - b.number));
/** внешних электронов у элемента главной подгруппы */
export const outer = (c: Cell): number => (c.sign === 'He' ? 2 : c.group);
/** ближайшая клетка к точке поля (в клетках, 0…10 и 0…11): палец толще клетки */
export function nearest(x: number, y: number): Cell | undefined {
  let best: Cell | undefined, d = .95;
  for (const c of CELLS) { const q = Math.hypot(c.col + .5 - x, c.row + .5 - y); if (q < d) { d = q; best = c; } }
  return best;
}

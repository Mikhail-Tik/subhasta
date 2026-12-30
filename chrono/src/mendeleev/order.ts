/* order.ts — the places of the elements, reckoned, not drawn: from what a chemist had in February 1869 and nothing later.
   What goes in: the atomic weight of the sheet of 1869, the atomicity («атомность»: with how many atoms of chlorine or hydrogen one atom
   joins) and whether the element gives a volatile compound with hydrogen. What comes out: a row (its kin) and a column. Kin stand in one
   ROW and the weights grow DOWN a column, as in the sheet itself; the school's table is this one turned on its side.
   Sources: briefs/mendeleev-istochniki.md 5 (weights), data/research/mendeleev/veshchestva.json (the rest). */
export interface Known { sign: string; weight: number; atomicity: 1 | 2 | 3 | 4; /** NH₃, H₂S, HCl… known by 1869 */ hydride: boolean }
export interface Place { sign: string; weight: number; row: number; column: number; /** set by its kin against its weight */ against?: boolean }
export interface Gap { row: number; column: number; above: number; below: number }

/** the wave of the first seven: 1 2 3 4 3 2 1, and from carbon on they join hydrogen */
export const rowOf = (e: Known): number => (e.hydride ? 7 - e.atomicity : e.atomicity - 1);

/** Laid one by one, the lightest first. The next goes down to the row of its kin; when that row is already behind, a new column begins.
 *  A row passed over is a gap: nothing known belongs there. */
export function lay(known: readonly Known[]): { places: Place[]; gaps: Gap[] } {
  const places: Place[] = [], gaps: Gap[] = [];
  let column = 0, last = -1, before: Place | null = null;
  for (const e of [...known].sort((a, b) => a.weight - b.weight)) {
    const row = rowOf(e);
    if (row <= last) {
      /* iodine 127 before tellurium 128: by weight Te would open a column for itself, its kin and iodine's say otherwise */
      const over: Place | null = before;
      if (over && row === last - 1 && !places.some((p) => p.column === column && p.row === row)) {
        places.push({ sign: e.sign, weight: e.weight, row, column, against: true });
        for (let i = gaps.length - 1; i >= 0; i--) if (gaps[i]!.column === column && gaps[i]!.row === row) gaps.splice(i, 1);
        continue;
      }
      column++; last = -1; before = null;
    }
    /* a column begins where its first known one stands: what is above it is not a gap between two known ones */
    if (before) for (let r = last + 1; r < row; r++) gaps.push({ row: r, column, above: before.weight, below: e.weight });
    before = { sign: e.sign, weight: e.weight, row, column };
    places.push(before); last = row;
  }
  return { places, gaps };
}

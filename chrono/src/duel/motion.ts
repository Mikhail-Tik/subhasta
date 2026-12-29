/** a turn that comes once in `every` seconds, at `when`, and takes `long` */
export function bump(t: number, every: number, when: number, long: number): number {
  const x = (((t - when) % every) + every) % every / long;
  return x < 1 ? Math.sin(Math.PI * x) ** 2 : 0;
}

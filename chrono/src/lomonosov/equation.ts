import { balanced, atoms, OF, type Equation } from './pairs';

/* The equation of today, put together by the viewer: the numbers before the formulas are his, one touch adds one. The atoms on both sides
   are counted under it; when they agree the scales are level and the line is his own. */
const EL = { H: 'водорода', C: 'углерода', Ca: 'кальция', N: 'азота', O: 'кислорода', S: 'серы', Cl: 'хлора', K: 'калия', Fe: 'железа', Cu: 'меди' } as const;
export function equation(q: Equation, done: () => void): HTMLElement {
  const box = document.createElement('div'), line = document.createElement('div'), foot = document.createElement('div');
  box.className = 'lm-eq'; foot.className = 'lm-count'; box.append(line, foot);
  const left = q.left.map(() => 1), right = q.right.map(() => 1); let ready = false, put: [number[], number] | null = null;
  const draw = (): void => {
    line.replaceChildren();
    const side = (all: Equation['left'] | Equation['right'], by: number[], name: string): void => all.forEach((x, i) => {
      if (i) line.append(' + ');
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${by[i]! > 1 || !ready ? by[i] : ''}</b>${OF[x[0]].says}${(x as readonly unknown[])[2] ?? ''}`;
      if (put && put[0] === by && put[1] === i) b.className = 'lm-put'; b.setAttribute('aria-label', `${name}: ${OF[x[0]].name}, коэффициент ${by[i]}`); b.disabled = ready;
      b.addEventListener('click', () => { by[i] = by[i]! % 4 + 1; put = [by, i]; check(); }); line.append(b);
    });
    side(q.left, left, 'слева'); line.append(' = '); side(q.right, right, 'справа');
    const a = atoms(q.left, left), c = atoms(q.right, right), off = (Object.keys({ ...a, ...c }) as (keyof typeof EL)[]).filter((e) => a[e] !== c[e]);
    foot.textContent = ready ? '' : off.length === 0 ? 'Атомы сошлись, но все числа делятся: сократите.' : (put ? 'Пока не сходится. ' : '') + off.slice(0, 2).map((e) => `${EL[e]}: слева ${a[e] ?? 0}, справа ${c[e] ?? 0}`).join('.  ');
  };
  /* twice the numbers balance as well, but the line is written with the least ones */
  const spare = (): boolean => [2, 3].some((n) => [...left, ...right].every((x) => x % n === 0));
  const check = (): void => { if (balanced(q, left, right) && !spare()) { ready = true; box.classList.add('lm-done'); draw(); /* the number he has set stands a moment before the quill takes it up */ setTimeout(done, 1500); } else draw(); };
  draw();
  /* some lines need no numbers but one: they are whole as they stand */
  if (balanced(q, left, right)) { ready = true; box.classList.add('lm-done'); draw(); setTimeout(done, 900); }
  return box;
}

/* What the check says of what it saw: plain numbers in, plain words out; no page here (tests/proverka.test.ts). */
export interface Seen {
  name: string;
  /** null: seen; else why it was not */
  bad: string | null;
  /** the place is not on the site yet: no fault of the machine */
  absent?: boolean;
  /** ms between its pictures, one after another */
  gaps?: number[];
  /** ms the card itself spends on a picture */
  card?: number;
  /** its canvas, points */
  size?: [number, number];
}
export interface Line { name: string; bad: string | null }

export const share = (xs: number[], q: number): number => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))] ?? 0; };
export const n1 = (v: number): string => v.toFixed(v < 10 ? 1 : 0).replace('.', ',');

/** three kinds of a place's pace: even, uneven, or slow; `panel` is the screen's own interval, ms */
export function pace(gaps: number[], panel = 1000 / 60): 'плавно' | 'с рывками' | 'медленно' {
  const due = Math.max(panel, 1000 / 60);
  if (share(gaps, .5) > due * 1.4) return 'медленно';
  return share(gaps, .95) > due * 2.2 ? 'с рывками' : 'плавно';
}
/** how much of its time the card is at work: that is what heats it */
export const load = (s: Seen): number => s.card && s.gaps?.length ? Math.min(100, Math.round(s.card / share(s.gaps, .5) * 100)) : 0;
export const HOT = 65;

/** The picture's own signs of trouble, from a small copy of it (RGBA): one flat colour, or nothing but black. */
export function flat(p: ArrayLike<number>): string | null {
  const seen = new Map<number, number>(), n = p.length / 4; let black = 0;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i]!, g = p[i + 1]!, b = p[i + 2]!, k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3;
    seen.set(k, (seen.get(k) ?? 0) + 1); if (r + g + b < 9) black++;
  }
  if (black > n * .97) return 'чёрный экран';
  return Math.max(...seen.values()) > n * .95 ? 'один ровный цвет вместо картинки' : null;
}

export function verdict(files: Line[], tricks: Line[], places: Seen[], panel?: number): { good: boolean; title: string; why: string[] } {
  const broken = [...files.filter((x) => x.bad).map((x) => `Файл «${x.name}»: ${x.bad}`), ...tricks.filter((x) => x.bad).map((x) => `Приём «${x.name}»: ${x.bad}`),
    ...places.filter((x) => x.bad && !x.absent).map((x) => `${x.name}: ${x.bad}`)];
  const heavy: string[] = [];
  for (const s of places) {
    if (s.bad || !s.gaps?.length) continue;
    const p = pace(s.gaps, panel), l = load(s);
    if (p !== 'плавно') heavy.push(`${s.name}: ${p}, ${n1(share(s.gaps, .5))} мс на кадр`);
    else if (l > HOT) heavy.push(`${s.name}: плавно, но видеокарта занята на ${l} %, будет греться`);
  }
  if (broken.length) return { good: false, title: 'Есть поломка', why: [...broken, ...heavy] };
  if (heavy.length) return { good: false, title: 'Картинка цела, но идёт тяжело', why: heavy };
  return places.some((s) => s.gaps?.length) ? { good: true, title: 'Всё хорошо', why: [] } : { good: false, title: 'Сцены не проверены', why: ['Ни одна сцена не открылась на этой странице.'] };
}

/** the browser by its own word: «Safari 26.1», «Chrome 143» */
export function browser(ua: string): string {
  const of = (r: RegExp): string => r.exec(ua)?.[1] ?? '';
  return of(/Edg\/(\d+)/) ? `Edge ${of(/Edg\/(\d+)/)}` : of(/Firefox\/([\d.]+)/) ? `Firefox ${of(/Firefox\/([\d.]+)/)}` : of(/Chrome\/(\d+)/) ? `Chrome ${of(/Chrome\/(\d+)/)}`
    : of(/Version\/([\d.]+).*Safari/) ? `Safari ${of(/Version\/([\d.]+).*Safari/)}` : ua.slice(0, 40);
}

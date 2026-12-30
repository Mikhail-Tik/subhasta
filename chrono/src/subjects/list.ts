/* subjects/list.ts — the school subjects over the globe (board SCI-2): subject → the person or the work → the scene. Every subject is
   one branch of its own, never mixed with another; inside it people and works stand in the order of time, and a second look sorts the
   same scenes by the class of the school. A subject owns no scene: it opens the one that stands in its own place on the globe, so a
   scene has several ways in and never a copy. Only what can be entered today is a door; what is being built may be named («скоро»).

   This file is in the first screen: names only, no pictures (they come with subjects/index.ts). */

/** the way into a scene: Lomonosov's table of 1756, his hearth of 1752, the viewer's own table on that hearth (board LAB-13; its trial is named by its
 *  sheet), or the sky over the man who fell at Austerlitz */
export type Way = 'lab-table' | 'lab-hearth' | 'lab-free' | 'sky';
export interface Trial {
  id: string; title: string;
  /** the class of the school, 8 to 11 */ grade: number;
  /** the picture of what is seen there (subjects/pictures) */ picture: string;
  way: Way;
  /** the sheet that is written after it (data/research/chemistry/sheets.json); a trial without one has nothing to write in formulas yet */
  sheet?: string;
  /** the author's own words over the picture, letter by letter as printed */ words?: string;
  /** a word beside the title, where the class is said above */ by?: string;
}
export interface Stop {
  id: string; years: string; name: string; where: string;
  /** where it stands on the globe, and what is written there */ at: [number, number]; mark: string; year: number;
  /** the button that goes in */ call?: string;
  /** the desk its sheets came from */ desk?: string;
  trials: Trial[];
}
export interface Subject {
  id: 'chemistry' | 'literature'; title: string;
  /** where the globe looks from while the subject is open: latitude, longitude, km, pitch, bearing; held upright, the second */
  sight: [number, number, number, number, number]; tall: [number, number, number, number, number];
  stops: Stop[];
}

export const SUBJECTS: Subject[] = [
  { id: 'chemistry', title: 'Химия', sight: [56.4, 17.5, 2300, 30, 0], tall: [58, 30.3, 5200, 0, 0], stops: [
    { id: 'lomonosov', years: '1752–1756', name: 'Михаил Ломоносов', where: 'Петербург, лаборатория на Васильевском острове', at: [59.941, 30.281], mark: 'Ломоносов', year: 1752,
      call: 'Встать к столу', desk: 'стол Ломоносова', trials: [
        { id: 'copper', title: 'Медь тяжелеет в огне', grade: 8, picture: 'subject-copper', way: 'lab-table', sheet: 'mass-copper' },
        { id: 'vessel', title: 'Запаянный сосуд', grade: 8, picture: 'subject-vessel', way: 'lab-table', sheet: 'sealed-vessel' },
        { id: 'glass', title: 'Стекло цвета моря', grade: 9, picture: 'subject-glass', way: 'lab-hearth', sheet: 'sea-glass' },
        { id: 'blue-precipitate', title: 'Голубые хлопья', grade: 8, picture: 'subject-blue', way: 'lab-free', sheet: 'blue-precipitate' },
        { id: 'copper-nail', title: 'Медный гвоздь', grade: 8, picture: 'subject-nail', way: 'lab-free', sheet: 'copper-nail' },
        { id: 'neutral', title: 'Невидимая встреча', grade: 8, picture: 'subject-crimson', way: 'lab-free', sheet: 'neutral' },
      ] },
    { id: 'mendeleev', years: '1869', name: 'Дмитрий Менделеев', where: 'Петербург, университет', at: [59.9415, 30.2995], mark: 'Менделеев', year: 1869, trials: [] },
  ] },
  { id: 'literature', title: 'Литература', sight: [47.2, 6.5, 2100, 30, 0], tall: [48.2, 16.8, 5200, 0, 0], stops: [
    { id: 'war-and-peace', years: '1805', name: '«Война и мир»', where: 'Лев Толстой · 10 класс', at: [49.128, 16.762], mark: 'Аустерлиц', year: 1805, call: 'Лечь под это небо', trials: [
      { id: 'austerlitz-sky', title: 'Небо Аустерлица', grade: 10, picture: 'subject-sky', way: 'sky', by: 'глазами князя Андрея', words: '…он видел над собою далекое, высокое и вечное небо.' },
    ] },
  ] },
];

/** The sky over Austerlitz is built on a branch of its own (board AU-1): its door is here from the day its folder is, and not before. */
const skies = import.meta.glob<{ lie(host: HTMLElement): { leave(): void } }>('../austerlitz/index.ts');
export const sky = Object.values(skies)[0];
export const canOpen = (way: Way): boolean => way !== 'sky' || !!sky;
/** the subjects that have a door today, with the trials one can enter */
export const openSubjects = (): Subject[] => SUBJECTS
  .map((s) => ({ ...s, stops: s.stops.map((p) => ({ ...p, trials: p.trials.filter((t) => canOpen(t.way)) })) }))
  .filter((s) => s.stops.some((p) => p.trials.length));
/** the same scenes in the order of the school: class by class, and inside a class by the years of the people */
export const byGrade = (s: Subject): { grade: number; trials: { trial: Trial; stop: Stop }[] }[] => {
  const all = s.stops.flatMap((stop) => stop.trials.map((trial) => ({ trial, stop })));
  return [...new Set(all.map((x) => x.trial.grade))].sort((a, b) => a - b).map((grade) => ({ grade, trials: all.filter((x) => x.trial.grade === grade) }));
};
/** `#chemistry`, `#literature`: the subject; `#chemistry-copper`: a trial of it, entered at once */
export function subjectOf(hash: string): { subject: Subject; trial?: Trial; stop?: Stop } | null {
  const m = /^#(chemistry|literature)(?:-([\w-]+))?$/.exec(hash), subject = m && openSubjects().find((s) => s.id === m[1]);
  if (!m || !subject) return null;
  for (const stop of subject.stops) { const trial = stop.trials.find((t) => t.id === m[2]); if (trial) return { subject, trial, stop }; }
  return { subject };
}

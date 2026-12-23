/* lesson/wake.ts — the one thing the first screen knows of the lesson mode: whether to read its part at once (a lesson's link, or a
   lesson this tab was in before a reload). Everything else of the lesson comes when it is asked for (lesson/index.ts). */
export const NOW_KEY = 'cg-lesson-now-v1';
export function lessonWanted(hash: string): boolean {
  if (hash.startsWith('#lesson-')) return true;
  try { return !!sessionStorage.getItem(NOW_KEY); } catch { return false; }
}

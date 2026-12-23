/** The places of the Europe guide that are battles with a film of their own (their «▷ Сражение»). Apart from `ui/europe.ts`, so
 *  that the page can ask it before the guide's own part is read (D-40). */
export const isBattle = (id: string): boolean => ['borodino','smolensk','austerlitz'].includes(id);

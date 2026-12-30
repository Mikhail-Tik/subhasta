/* ui/bookface.ts — BOARD AU-2: the one letter for the lines out of books, in every scene. To change it everywhere, change USED; nothing else knows which it is.
   A letter lying on the light of a picture is let out a little and is a little heavier than on paper; every face carries its own measures, so that a line stands as large and as even in either. */
export interface BookFace {
  /** the family as a page names it */ family: string; weight: number; italic: boolean;
  /** ems: what is let in between letters, from row to row; and the size beside the first face, whose small letters are taken as the measure */ track: number; leading: number; size: number;
  /** its files: slanted for the line, upright for the page of the book */ load(): Promise<unknown>;
}
const own = async (family: string, files: [URL, string][]): Promise<unknown> => Promise.all(files.map(async ([url, style]) => document.fonts.add(await new FontFace(family, `url(${url.href})`, { style, weight: '400' }).load())));
export const FACES = {
  /** Claude Garamond's letter of the sixteenth century, as Christian Thalmann drew it anew */
  cormorant: { family: '"Cormorant Garamond"', weight: 600, italic: true, track: 0.012, leading: 1.30, size: 1, load: () => Promise.all([import('@fontsource/cormorant-garamond/600.css'), import('@fontsource/cormorant-garamond/600-italic.css')]) },
  /** the modern face in which books were set in Russia and in Europe about 1900, drawn anew by Alexey Kryukov */
  oldStandard: { family: '"Old Standard TT"', weight: 400, italic: true, track: -0.006, leading: 1.30, size: 0.93, load: () => own('Old Standard TT', [[new URL('./bookface/old-standard-regular.woff2', import.meta.url), 'normal'], [new URL('./bookface/old-standard-italic.woff2', import.meta.url), 'italic']]) },
} satisfies Record<string, BookFace>;
export const USED: keyof typeof FACES = 'cormorant';
export const FACE: BookFace = FACES[USED];
/** as CSS and a canvas write it: the slanted letter of a line, the upright one of a page */
export const written = (size: string, upright = false): string => `${FACE.italic && !upright ? 'italic ' : ''}${FACE.weight} ${size} ${FACE.family}, Georgia, serif`;
/** the letters have to be there before the first line comes */
export const ready = (): Promise<unknown> => FACE.load().then(() => Promise.all(['Как же', '…?'].map((s) => document.fonts.load(written('90px'), s)))).catch(() => undefined);

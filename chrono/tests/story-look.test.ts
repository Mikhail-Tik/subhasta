/* C-32 look (lane A): the day's story has a door under the caption on the globe, the film's panel keeps its room from the flags,
   the other flags step back while the film runs, and a far door of the time machine is never larger than a near one. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (p: string): string => readFileSync(p, 'utf8');

describe('the day story on the globe (C-32 look)', () => {
  it('the ribbon offers the day\'s story where the day has one, and it opens the film', () => {
    const rib = read('src/ui/sametime.ts'), main = read('src/main.ts');
    expect(rib).toContain("el('button', 'cg-st-story')");
    expect(main).toContain('story: () => { if (storyNow) playStory(storyNow, 0); }');
    expect(main).toContain('storyFilm: (story, from) => playStory(story, from)');
  });
  it('the film\'s panel is kept clear of flags and names; other flags step back', () => {
    expect(read('src/main.ts')).toContain(".cg-story-film .cg-sf");
    expect(read('src/ui/styles/storyfilm.css')).toContain('.cg-story-film .cg-pin:not(.cg-pin-story):not(.cg-pin-path).cg-pin-on{opacity:.42');
  });
  it('a quiet door (another year) is set in a smaller size, not in an em of a larger parent', () => {
    expect(read('src/ui/styles/film.css')).toContain('.cg-pin.cg-pin-quiet{font-size:max(.52rem,8px);');
  });
});

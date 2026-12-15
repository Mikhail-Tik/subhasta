import { describe, expect, it } from 'vitest';
import pilot from '../../data/research/v35/stories_synchrony_1825.json';
import world from '../../data/research/v35/us.json';
import { eraSchema } from '../src/core/validate';

const story = pilot.stories[0];
const node = eraSchema.shape.synchrony.element.shape;

describe('the 1825 synchrony story', () => {
  it('dates the act and distinguishes the Java event from the writing of the chronicle', () => {
    const dates = Object.fromEntries(story.steps.map(step => [
      step.id, {
        event: node.date.parse({ start: step.date, precision: 'day' }),
        document: node.date.parse(step.documentDate),
        later: step.later,
      },
    ]));
    expect(dates).toEqual({
      'chuquisaca-act-1825': {
        event: { start: '1825-08-06', precision: 'day' },
        document: { start: '1825-08-06', precision: 'day' }, later: false,
      },
      'tegalrejo-java-war-1825': {
        event: { start: '1825-07-20', precision: 'day' },
        document: { start: '1831-05-20', end: '1832-02-05', precision: 'day' }, later: true,
      },
    });
  });

  it('resolves each provenance reference and each terminal synchrony row once', () => {
    const sources = eraSchema.shape.sources.parse(pilot.sourceRecords);
    const sourceIds = sources.map(source => source.id);
    expect(new Set(sourceIds).size).toBe(sourceIds.length);
    expect(new Set(sources.map(source => source.url)).size).toBe(sources.length);
    for (const source of sources) expect(source.url).toMatch(/^https:\/\//);
    const referencesByStep: Record<string, string[]> = {
      'chuquisaca-act-1825': ['altoperu-acta-text', 'altoperu-inventory'],
      'tegalrejo-java-war-1825': ['babad-diponegoro', 'diponegoro-estate'],
    };
    const cited = new Set<string>();
    const stepIds = story.steps.map(step => step.id);
    expect(new Set(stepIds).size).toBe(stepIds.length);

    for (const step of story.steps) {
      const references = node.provenance.array().min(1).parse(step.provenance);
      expect(references.map(ref => ref.sourceId).sort()).toEqual(referencesByStep[step.id]);
      for (const ref of references) {
        expect(sourceIds).toContain(ref.sourceId);
        expect(ref.certainty).toBe('S');
        expect(ref.certainty).toBe(step.vf);
        cited.add(ref.sourceId);
      }
      expect(world.synchrony.filter(row => row.storyStepId === step.id)).toHaveLength(1);
    }
    expect(cited).toEqual(new Set(sourceIds));
  });

  it.each(['ru', 'en'] as const)('provides the title, scene and source note in %s', lang => {
    const fields = [story.n, story.lede, ...story.steps.flatMap(s => [s.place, s.h, s.t, s.note])];
    for (const field of fields) {
      expect(field[lang].trim()).toMatch(lang === 'ru' ? /[А-Яа-яЁё]/ : /[A-Za-z]/);
      expect(field.ru).not.toBe(field.en);
    }
  });
});

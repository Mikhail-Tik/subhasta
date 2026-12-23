/* C-20: султан, названный в словах о шапке, есть и в рисунке (донской казак 1812 года, Висковатов, V). */
import { describe, expect, it } from 'vitest';
import uniforms from '../src/data/eras/1812/uniforms.generated.json';

describe('султан на шапке', () => {
  it('у донского казака белый султан в рисунке', () => {
    const u = (uniforms as { id: string; drawing?: { plume?: string } }[]).find((x) => x.id === 'ru-don-cossack-1812');
    expect(u?.drawing?.plume).toBe('#ece7da');
  });
});

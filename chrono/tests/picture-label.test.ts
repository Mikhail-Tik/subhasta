import { describe, expect, it } from 'vitest';
import { labelName, makerOf, type MuseumPicture } from '../src/core/pictures';

const pic = (author: string, date = ''): MuseumPicture => ({ author, date, inst: { en: '', ru: '' } } as unknown as MuseumPicture);

describe('a museum label names the maker as a reader says it', () => {
  it('turns a catalogue heading round and drops the role', () => {
    expect(labelName('Campe, Friedrich, 1777-1846 (artist)').name).toBe('Friedrich Campe, 1777–1846');
    expect(labelName('Porter, Robert Ker, Sir, 1777-1842, cartographer').name).toBe('Sir Robert Ker Porter, 1777–1842');
    expect(labelName('Opitz, Georg Emanuel, 1775-1841 Artist.').name).toBe('Georg Emanuel Opitz, 1775–1841');
    expect(labelName('Théodore Géricault (French, 1791–1824)').name).toBe('Théodore Géricault, 1791–1824');
  });
  it('leaves markup, «mentioned on object» and the place with the record', () => {
    expect(labelName("<span><a href='x'>Scotti, Domenico (b. 1780)</a> (Artist)</span>").name).toBe('Domenico Scotti, р. 1780');
    expect(labelName('prentmaker: George Cruikshank (vermeld op object), Engeland')).toEqual({ name: 'George Cruikshank', role: 'prentmaker' });
  });
  it('puts the hand that made the picture before its publisher, and names a publisher only when no hand is known', () => {
    expect(makerOf(pic('Dighton, Denis, 1792-1827 (artist); Palser, Thomas, active 1803-1843 (publisher)', '1815'))).toBe('Denis Dighton, 1792–1827 · 1815');
    expect(makerOf(pic('drukker: Gihaut frères (vermeld op object), Parijs', '1813'))).toBe('изд. Gihaut frères · 1813');
    expect(makerOf(pic('prentmaker: anoniem, Nederland', '1812'))).toBe('1812');
  });
});

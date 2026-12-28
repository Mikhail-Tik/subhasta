import { describe, expect, it } from 'vitest';
import { saddleProof } from '../src/field3d/torzhok/review';
import { torzhok1812 } from '../src/data/eras/timemachine/torzhok-1812';

describe('G-3: сравнение у крыльца', () => {
  it('оставляет обычный вход, память гонца и другие места без изменений', () => {
    expect(saddleProof(torzhok1812.id, 'yard', '?courier=abc')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'yard', '?torzhok=town')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'room', '?torzhok=saddle')).toBeNull();
    expect(saddleProof('fili-1812', 'yard', '?torzhok=saddle')).toBeNull();
  });
  it('пускает в оба кадра только из двора Торжка', () => {
    for (const view of ['before', 'saddle']) {
      expect(saddleProof(torzhok1812.id, torzhok1812.spaces[0].id, '?courier=abc&torzhok=' + view)).toBe(view);
    }
  });
});

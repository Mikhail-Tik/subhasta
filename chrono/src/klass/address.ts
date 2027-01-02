/* klass/address.ts — адреса внутри раздела «8 класс»: «#8-klass/urok-gonets» ↔ «urok-gonets». */
import { KLASS, klassAt } from '../open/places';
export const klassPath = (hash: string): string => (klassAt(hash) ? hash.slice(KLASS.length + 1) : '');
export const to = (path = ''): string => (path ? `${KLASS}/${path}` : KLASS);

import type { Hat } from './portrait';

export type Job = 'asleep' | 'warm' | 'watch' | 'mend' | 'call' | 'shoulder' | 'listen' | 'stoop';
type Place = [Job, number, number, number, number, number, Hat, number, number];
// The known direction of withdrawal doesn't identify the people, their unit
// or the layout of a camp. These are local metre marks for the reconstruction.
export const places: Place[] = [
  ['asleep', 1.98, -2.76, .76, 1.69, .99, 'cap', 0x655b50, 0x998970],
  ['warm', 3.85, -2.15, -1.39, 1.725, .93, 'bare', 0x294033, 0xb09f81],
  ['watch', 3.53, -4.63, -.35, 1.81, 1.06, 'shako', 0x63584b, 0x827665],
  ['mend', 3.95, -12.94, 2.36, 1.63, .97, 'cap', 0x594f42, 0x91816c],
  ['call', 3.08, -9.3, -1.94, 1.784, 1.03, 'bare', 0x293e34, 0xaf9e82],
  ['shoulder', 7.52, -14.81, -1.45, 1.67, 1.09, 'shako', 0x594c3e, 0x97866c],
  ['listen', 5.48, -10.58, .28, 1.742, .95, 'shako', 0x233b30, 0x998d77],
  ['stoop', -5.14, -12.55, -1.06, 1.701, 1.07, 'cap', 0x554d41, 0x9d8e72],
];

import { type Pose } from '../sceneshot';

export type Place = 'bastille' | 'cathedral';
export interface View {
  id: string; name: string; place: Place; pose: Pose; pins: string[];
}
function view(id: string, name: string, place: Place, eye: number[], aim: number[], fov: number, pins: string): View {
  const [x, y, z] = eye, [lx, ly, lz] = aim;
  return { id, name, place, pose: { x, y, z, lx, ly, lz, fov }, pins: pins.split(' ') };
}
export const views = [
  view('street', 'Улица', 'bastille', [4, 2.35, 39], [-1, 7.6, -11], 49, 'plan horse bread hulin artillery launay press crowd air'),
  view('bridge', 'Мост', 'bastille', [1.3, 2.1, 8], [-2, 4.5, -11], 62, 'water guard launay sentry plan'),
  view('moat', 'Ров', 'bastille', [1.1, 2.75, -4.2], [11, -4.4, -5.5], 61, 'water plan'),
  view('bread', 'Булочная', 'bastille', [-8.9, 1.69, 21.5], [-13.4, 1.41, 23.6], 49, 'bread wage carrier routine desmoulins'),
  view('square', 'Площадь', 'bastille', [0, 1.67, 6.7], [-.6, 1.36, 13.5], 55, 'hulin thuriot artillery crowd cart press'),
  view('air', 'С высоты', 'bastille', [51, 53, 36], [-2, 6, -36], 51, 'plan dispatch weather air guard crowd'),
  view('west', 'Собор', 'cathedral', [10, 7, 87], [0, 31, -3], 52, 'rose cathedral seine'),
  view('nave', 'Неф', 'cathedral', [1, 2, -15], [0, 11, -48], 61, 'nave rose'),
  view('organ', 'Орган', 'cathedral', [0, 7, -39], [0, 17, -3], 54, 'rose nave'),
  view('river', 'Сена', 'cathedral', [59.5, 2.8, 48], [81, -1, -12], 52, 'seine'),
];

// Optional close views from the reading sheet. These are memory cues, not stops in a route.
export const details = [
  view('launay', 'Лоне', 'bastille', [5.48,25.31,-15.10], [4,24.52,-17.1], 49, 'launay'),
  view('hulin', 'Улен', 'bastille', [0,1.66,8], [1.65,1.23,11.3], 43, 'hulin'),
  view('thuriot', 'Тюрио', 'bastille', [-1,1.65,10], [-2.3,1.21,12.8], 42, 'thuriot'),
  view('desmoulins', 'Демулен', 'bastille', [-3,1.63,24], [-5.8,1.25,25.5], 43, 'desmoulins'),
];
export const interior = (v: View) => v.id === 'nave' || v.id === 'organ';
export const pilotHash = (p: Place) => p === 'bastille' ? '#ground-bastille-1789' : '#ground-notre-dame-1789';
export const fromHash = () => views.find(v => pilotHash(v.place) === location.hash) ?? views[0];
export function constrain(x: number, z: number, view: View) {
  const limit = (a: number, min: number, max: number) => Math.max(min, Math.min(max, a));
  if (view.id === 'launay') return [limit(x, -5, 5), limit(z, -18, -15.1)];
  if (interior(view)) return [limit(x, -4.7, 4.7), limit(z, -58, -6)];
  if (view.place === 'cathedral') return [limit(x, -40, 60), limit(z, 5, 92)];
  if (view.id === 'air') return [limit(x, -65, 65), limit(z, -64, 65)];
  // Leave the bridge only at its street end. No sideways teleport over the ditch.
  return z < 10 && Math.abs(x) <= 1.45
    ? [x, limit(z, -12.5, 10)] : [limit(x, -13, 13), limit(z, 10, 72)];
}

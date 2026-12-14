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
  view('street', 'Улица', 'bastille', [0, 1.7, 34], [-.6, 8.35, -11], 58, 'plan horse bread hulin artillery launay press crowd air'),
  view('bridge', 'Мост', 'bastille', [1.3, 1.7, 8], [-2, 4.5, -11], 62, 'water guard launay sentry plan'),
  view('moat', 'Ров', 'bastille', [1.1, 1.7, -4.2], [11, -4.4, -5.5], 61, 'water plan'),
  view('bread', 'Булочная', 'bastille', [-8.9, 1.69, 21.5], [-13.4, 1.41, 23.6], 49, 'bread wage carrier routine desmoulins'),
  view('square', 'Площадь', 'bastille', [0, 1.7, 6.7], [-.6, 2.2, 13.5], 59, 'hulin thuriot artillery crowd cart press'),
  view('air', 'С высоты', 'bastille', [51, 53, 36], [-2, 6, -36], 51, 'plan dispatch weather air guard crowd'),
  view('west', 'Собор', 'cathedral', [6, 1.7, 62], [0, 26.4, 0], 65, 'rose cathedral seine'),
  view('arch', 'Аркбутаны', 'cathedral', [57, 1.7, -15], [8, 21, -48], 58, 'seine'),
  view('nave', 'Неф', 'cathedral', [1, 1.7, -15], [0, 11, -48], 61, 'nave rose'),
  view('organ', 'Орган', 'cathedral', [0, 7, -39], [0, 17, -3], 54, 'rose nave'),
  view('river', 'Сена', 'cathedral', [59.5, 1.7, 48], [81, -1, -12], 52, 'seine'),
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
type Bounds = [number, number, number, number];
const tower: Bounds = [-5, 5, -18, -15.1], nave: Bounds = [-4.7, 4.7, -58, -6];
const arch: Bounds = [41, 60, -80, 45], parvis: Bounds = [-40, 60, 5, 92];
const air: Bounds = [-65, 65, -64, 65], bridge: Bounds = [-1.45, 1.45, -12.5, 10], street: Bounds = [-13, 13, 10, 72];
function bounds(x: number, z: number, view: View): Bounds {
  if (view.id === 'launay') return tower;
  if (interior(view)) return nave;
  if (view.id === 'arch') return arch;
  if (view.place === 'cathedral') return parvis;
  if (view.id === 'air') return air;
  // Leave the bridge only at its street end. No sideways teleport over the ditch.
  return z < 10 && Math.abs(x) <= 1.45 ? bridge : street;
}
export function constrain(x: number, z: number, view: View, out: [number, number] = [0, 0]) {
  const [minX, maxX, minZ, maxZ] = bounds(x, z, view);
  out[0] = Math.max(minX, Math.min(maxX, x));
  out[1] = Math.max(minZ, Math.min(maxZ, z));
  return out;
}

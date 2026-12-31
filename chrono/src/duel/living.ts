import * as T from 'three';
import { load1837 } from '../field3d/living/data';
import { Follow } from '../field3d/living/follow';
import { DANTES, DARCHIAC, gentleman, SKY as OVER, SKYLIT } from '../field3d/living/gentlemen';
import type { Walker } from './gait';
import type { Man } from './men';
import { SKY } from './sky';

/* Dantes and d'Archiac on the living body (lane H, briefs/zhivye-lyudi-dueli.md). The story, the feet and the looks stay with Walker and Man;
   here a body carries them out: only for who is in the picture, and no finer than his distance asks for. */
type Two = 'dantes' | 'darchiac';
const TWO = ['dantes', 'darchiac'] as const;
/** the light of that sky as three's own probe takes it: the nine numbers of `BATHED` (sky.ts) with what they are multiplied by there */
const LIGHT: readonly (readonly [number, number, number, number])[] = [[.886227, .1899, .2157, .3258], [1.023328, -.0249, -.0109, .0219], [1.023328, -.0396, -.0199, -.0038], [1.023328, .0109, .0057, .0017], [.858086, .0016, .0015, .0011], [.858086, -.0058, -.0052, -.0028], [.247708, .0116, .0069, .0034], [.858086, -.0067, -.0026, 0], [.429043, .024, .0169, .0114]];
const WAY = {
  dantes: { id: 'dantes', wait: ['oldWait', 2.7, 4.1, false], unrest: .8, swing: .8, breath: .4, stoop: .02 },
  darchiac: { id: 'darchiac', wait: ['oldWait', 4.4, 6, true], unrest: 1, swing: 1, breath: .45, stoop: .04 },
} satisfies Record<Two, ConstructorParameters<typeof Follow>[1]>;
/** how far one sees a face, a hand, a figure; a step back before it changes again, so that it does not flicker at the border */
export const NEAR = 4, MIDDLE = 10;
export const viewAt = (d: number, was: number): 0 | 1 | 2 => { const k = (v: number): number => (was > v ? -.4 : .4); return d < NEAR + k(0) ? 0 : d < MIDDLE + k(1) ? 1 : 2; };

export const wardrobe = load1837;
export class Living {
  readonly men;
  private readonly since = { dantes: 0, darchiac: 0 };
  constructor(scene: T.Scene, { body, motion }: Awaited<ReturnType<typeof load1837>>) {
    SKYLIT.value = 1; OVER.glsl = `${SKY}\n vec3 skyIn(vec3 d) { return dusk(d); }`;
    scene.add(new T.LightProbe(new T.SphericalHarmonics3().set(LIGHT.map(([k, r, g, b]) => new T.Vector3(r, g, b).multiplyScalar(Math.PI / k)))));
    const one = (who: Two, how: typeof DANTES) => { const g = gentleman(body, motion, how), { group } = g.person.man; group.name = who; scene.add(group); return { g, group, long: how.suit.coat === 'greatcoat', follow: new Follow(g.person.man, WAY[who]) }; };
    this.men = { dantes: one('dantes', DANTES), darchiac: one('darchiac', DARCHIAC) };
  }
  /** before a picture: whoever is in it stands as his walker does at second t */
  show(men: Record<Two, Man>, t: number, eye: T.Vector3, sees: (hips: T.Vector3) => boolean): void {
    for (const who of TWO) {
      const m = this.men[who], w: Walker = men[who].w; m.group.visible = sees(w.hips); if (!m.group.visible) continue;
      const dt = Math.min(.25, Math.max(0, t - this.since[who])); this.since[who] = t;
      m.g.person.man.look(viewAt(eye.distanceTo(w.hips), m.g.person.man.view));
      m.follow.at(w, t, dt, men[who].at);
      /* the skirts go round the thighs */
      const { rig } = m.g.person.man, { uThigh, uKnee } = m.g.person.thighs;
      (['L', 'R'] as const).forEach((d, n) => { const a = rig.X[rig.i[`thigh${d}`]!]!, b = rig.X[rig.i[`shin${d}`]!]!; uThigh.value[n]!.set(a[0], a[1], a[2], m.long ? .112 : .094); uKnee.value[n]!.set(b[0], b[1], b[2], m.long ? .11 : .082); });
      m.g.wear(dt);
    }
  }
}

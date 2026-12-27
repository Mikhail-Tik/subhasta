import * as T from 'three';
import { Carving, LEATHER } from './carving';
import type { Air } from './air';
import type { V3 } from '../shared/form';

// Local origin at the wrist. Negative Y runs down the hand, negative X
// through the palm and negative Z out at the thumb. The two leathers lie
// together in a channel at (-23,-74) mm.
export function glove(u: Air) {
  const k = new Carving(), skin = 0x87573a, seam = 0xb38256;
  const profile = [
    [.015, .024, .032], [.004, .024, .033], [-.004, .021, .03], [-.012, .022, .031], [-.02, .019, .032],
    [-.038, .022, .039], [-.055, .021, .043], [-.073, .022, .043], [-.086, .018, .038], [-.095, .004, .035],
  ];
  k.rows(profile.length, 40, true, (j, i) => {
    const [y, h, w] = profile[j], a = i * Math.PI / 20, x = Math.cos(a), z = Math.sin(a);
    const creases = .001 * Math.cos(4 * a + j) * Math.sin(j * .92);
    k.vertex([x * (h + creases) - .002, y + creases, z * w], [x, j === 9 ? -.93 : 0, z * .53], skin, LEATHER, .76 + .19 * x);
  });
  for (const y of [.005, -.004]) {
    const ring = new T.TorusGeometry(.029, .0014, 7, 36).scale(.84, 1.13, 1).rotateX(Math.PI / 2).translate(-.002, y, 0);
    k.add(ring, seam, LEATHER);
  }
  const lengthOffset = [.001, .003, 0, -.005];
  for (let i = 0; i < 4; i++) {
    const z = -.031 + i * .021, d = lengthOffset[i], r = .0119 - i * .00056;
    const pts: V3[] = [[.005, -.062, z], [.004, -.085 - d, z], [-.008, -.101 - d, z + .001], [-.032, -.101 - d, z], [-.046, -.085 - d, z], [-.046, -.063, z], [-.036, -.053, z]];
    k.line(pts, r * 1.16, skin, LEATHER, .76, 26);
    k.oval(pts.at(-1)!, [r * .87, r, r * .85], skin, LEATHER);
    k.line(pts.map(([x, y, b]) => [x, y, b - r * .91]), .00094, seam, LEATHER, .74, 24);
    if (i < 3) {
      const z0 = z + .0095;
      k.line([[.02, -.028, z0 * .5], [.021, -.054, z0 * .89], [.02, -.074, z0]], .00116, seam, LEATHER, .82, 11);
      for (let j = 0; j < 8; j++) {
        const t = j / 8;
        k.line([[.022, -.034 - t * .038, z0 * (.6 + .4 * t)], [.022, -.036 - t * .038, z0 * (.6 + .4 * t)]], .00057, 0xe6c899, LEATHER, 1, 2);
      }
    }
  }
  k.line([[0, -.016, -.017], [.001, -.042, -.034], [-.006, -.062, -.048], [-.023, -.078, -.052], [-.04, -.089, -.042]], .018, skin, LEATHER, .68, 28);
  k.oval([-.04, -.089, -.042], [.012, .012, .012], skin, LEATHER);
  k.line([[.014, -.018, -.026], [.018, -.041, -.039], [.007, -.06, -.053], [-.018, -.082, -.062], [-.037, -.096, -.049]], .0012, seam, LEATHER, .7, 21);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .74 });
  mat.onBeforeCompile = shader => {
    shader.uniforms.grain = u.grain;
    shader.vertexShader = 'varying vec3 hand;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhand=position;');
    shader.fragmentShader = 'varying vec3 hand; uniform sampler2D grain;\n' + shader.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
      #include <color_fragment>
      vec2 at=hand.yz+hand.x*vec2(.39,.87);
      vec3 nap=texture2D(grain,at*8.).rgb-.5;
      float patches=texture2D(grain,at*.51).r;
      diffuseColor.rgb*=.71+.36*nap.r+.48*patches;
    `).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+nap*.21);');
  };
  return new T.Mesh(k.finish(), mat);
}

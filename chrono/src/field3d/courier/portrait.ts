import { pocket } from './pocket';
import * as T from 'three';
import { Carving, HIDE, MANE, METAL } from './carving';
import { surfaceHeight } from './land';
import { dice } from './air';
import { Kit } from '../room/props';
import { dress, skeleton, type Fabric, type Wardrobe } from './skins';

// Details share the rest axes of the head and move with its bone.
export type Hat = 'cap' | 'bare' | 'shako';
const hairAndHat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: T.DoubleSide });
const trim = new T.MeshStandardMaterial({ vertexColors: true, metalness: .26, roughness: .63 });

function portrait(seed: number, hat: Hat, near: boolean) {
  const k = new Carving(), rand = dice(718 + seed);
  const dark = [0x33231b, 0x402f23, 0x4b443e, 0x251c18][seed % 4];
  for (const s of [-1, 1]) {
    k.oval([s * .0294, 1.6355, .1288], [.0144, .0142, .0147], 0xbcaaa0, HIDE);
    k.oval([s * .0296, 1.634, .1425], [.0061, .0061, .0015], 0x382d1e, HIDE);
    k.oval([s * .0296, 1.634, .1439], [.003, .003, .0006], 0x161311, HIDE);
    k.oval([s * .031, 1.635, .1444], [.00076, .00068, .00025], 0xcee8fb, METAL);
    // The follicles follow the upper lip. Dark roots and pale tips break
    // the edge of the moustache against the cheek.
    if ((seed % 3 !== 1 || seed === 4) && seed !== 8) for (let j = 0; j < (near ? 265 : 30); j++) {
      const t = rand(), x = .0005 + .025 * t, y = 1.584 - .014 * t * t - .007 * rand();
      const z = .159 - .013 * t * t, length = .002 + (.012 - .010 * t * t) * rand();
      k.line([[s * x, y, z - .003], [s * (x + .002), y - .002, z + .002], [s * (x + .004), y - length * .76, z + .0004 - .005 * t], [s * (x + .004 + .008 * rand()), y - length - .003 * t, z - .003 - .014 * t]],
        .00025 + .00029 * rand(), [0x503321, 0x714933, 0x38261f, 0x835338][j % 4], MANE, .04, 4);
    }
    if (seed === 0) for (let j = 0; j < 76; j++) {
      const t = rand(), x = .017 + .027 * t, y = 1.631 + .0015 * Math.cos(t * 6.28) - t * .0006, z = .1447 - .004 * (t - .5) ** 2;
      k.line([[x * s, y, z - .002], [(x + .0008) * s, y - .0008, z + .0008], [(x + .002) * s, y - .002 - rand() * .001, z + .002]], .00016, 0x694338, MANE, .045, 2);
    }
    // Combed back over the ear. Fine strands share a root, fan at the
    // bend, then curl back into the head at different heights.
    const locks = near ? 18 : 9;
    for (let j = 0; j < locks; j++) {
      const t = (j + rand()) / locks;
      const z = .075 + .033 * t, x = .076 - .006 * t * t;
      const drop = .013 + .023 * (1 - t) + .006 * Math.sin(8 * t) + rand() * .016;
      for (let f = 0; f < (near ? 9 : 4); f++) {
        const offset = (rand() - .5) * .006, h = drop + .017 * rand();
        const sweep = .009 + .009 * t + .011 * rand();
        k.line([[(x - .006) * s, 1.684, z + offset],
          [(x + offset) * s, 1.661, z + .006],
          [(x + .003 + offset) * s, 1.665 - h * .55, z + .002 + offset],
          [(x + offset) * s, 1.661 - h * .86, z - sweep * .54 + offset],
          [(x - .006) * s, 1.663 - h, z - sweep + offset]],
          .00044 + .00052 * rand(), f % 3 ? dark : 0x77543e, MANE, .035, 7);
      }
    }
    for (let j = 0; j < (near ? 94 : 26); j++) {
      const t = rand(), x = .009 + t * .039;
      const y = 1.648 + .004 * Math.sin(3.4 * t) + .004 * rand(), z = .1555 - .018 * t * t * t;
      k.line([[x * s, y, z - .003], [s * (x + .003), y + .001, z], [s * (x + .006), y + .0008, z - .001]], .00039, j % 2 ? 0x654333 : 0x795539, MANE, .07, 3);
    }
    for (let j = 0; j < (near ? 280 : 55); j++) {
      const t = rand(), a = 1.09 + t * 2.07, h = .029 + .032 * t + .018 * rand();
      const x = Math.sin(a) * .081 * s, z = .058 + Math.cos(a) * .112;
      k.line([[x * .84, 1.702, z], [x, 1.674, z + .002], [x * 1.026, 1.687 - .61 * h, z - .013], [x * .943, 1.686 - h, z - .031]], .00043 + rand() * .00078, [0x241814, 0x3b2d20, 0x251d18, 0x534131][j % 4], MANE, .03, 5);
    }
  }
  if (hat === 'bare') {
    // A scalp of short overlapping locks with the hairline higher above the eyes.
    k.rows(22, 64, true, (j, i) => {
      const a = Math.PI * i / 32, h = (1.86 - .56 * Math.cos(a) + .04 * Math.sin(17 * a)) * (1 - j / 22);
      const x = Math.sin(h) * Math.sin(a), z = Math.sin(h) * Math.cos(a);
      const r = 1 + .018 * Math.cos(16 * a + h * 3) + .02 * Math.sin(23 * a - h * 4);
      k.vertex([.083 * x * r, 1.666 + .091 * Math.cos(h), .048 + .107 * z * r],
        [x, Math.cos(h), z], dark, MANE, .62 + .11 * Math.sin(16 * a + h * 3));
    });
    for (let i = 0; i < (near ? 690 : 315); i++) {
      const a = rand() * Math.PI * 2, h = .019 + .032 * rand(), x = Math.sin(a), z = Math.cos(a);
      k.line([[-.034 * rand(), 1.73, .037], [.048 * x, 1.75 + .012 * rand(), .052 + .069 * z], [.079 * x, 1.699 + .023 * rand(), .054 + .109 * z],
      [.068 * x + .017 * z, 1.7 - h * (.82 - .52 * z), .054 + .106 * z]], .0011 + rand() * .0013, [dark, 0x30251b, 0x423323][i % 3], MANE, .035, 8);
    }
  } else if (hat === 'shako') {
    k.add(shako().translate(0, 1.666, .053), 0x241f1b, HIDE);
    k.oval([0, 1.739, .174], [.032, .039, .004], 0x93754d, METAL);
  } else {
    const band = (a: number, r: number, y: number) => [Math.sin(a) * r - .017 * (y - 1.673), y + .006 * Math.cos(2 * a + .9), .053 + Math.cos(a) * r * 1.18] as [number, number, number];
    const profile = [[.078, 1.667], [.088, 1.67], [.089, 1.673], [.09, 1.703], [.092, 1.706], [.109, 1.712], [.123, 1.739], [.122, 1.746], [.11, 1.75], [.088, 1.746], [.069, 1.748], [.001, 1.758]];
    k.rows(profile.length, 80, true, (j, i) => {
      const a = i * Math.PI / 40, [r, y] = profile[j], w = (j > 4 ? Math.min(1, r * 15) : .22);
      const p = band(a, r + w * (.003 * Math.sin(7 * a) + .002 * Math.cos(11 * a)), y);
      p[0] -= .016 * w; p[1] += w * (.009 * Math.sin(a) + .002 * Math.sin(9 * a));
      k.vertex(p, [Math.sin(a), j > 7 ? 1 : 0, Math.cos(a)], j === 4 ? 0x782820 : j < 4 ? 0x312927 : 0x30312d, HIDE);
    });
    for (const j of [1, 4, 7]) {
      const loop: [number, number, number][] = [];
      for (let i = 0; i <= 88; i++) {
        const a = i * Math.PI / 44, [r, y] = profile[j], w = j > 4 ? 1 : .22;
        const p = band(a, r + .0008 + w * (.003 * Math.sin(7 * a) + .002 * Math.cos(11 * a)), y);
        p[0] -= .016 * w; p[1] += w * (.009 * Math.sin(a) + .002 * Math.sin(9 * a));
        loop.push(p);
      }
      k.line(loop, j === 4 ? .0017 : .0011, j === 4 ? 0x88332b : 0x44372c, HIDE, 1, 88);
    }
  }
  const g = k.finish(); g.computeVertexNormals();
  return new T.Mesh(g, hairAndHat);
}

export function shako() {
  const k = new Kit();
  k.cyl(.096, .122, .20, 0x251f1a, [0, .10, 0], undefined, 30);
  k.cyl(.124, .124, .016, 0x211b18, [0, .204, 0], undefined, 30);
  k.cyl(.10, .098, .022, 0x322720, [0, .012, 0], undefined, 30);
  k.put(new T.SphereGeometry(1, 22, 9).scale(.088, .005, .063), 0x231d19, [0, .004, .078], [.21, 0, 0]);
  k.ball(.023, 0x833527, [0, .219, .102], 1.3);
  k.stick([0, .226, .10], [0, .343, .069], .019, .014, 0x23201e, 9);
  return k.done().scale(1, 1, 1.1);
}

export function person(assets: Wardrobe, id: number, hat: Hat, coat: number, trousers: number) {
  const near = id <= 3 && !pocket || id === 8, officer = id === 8, face = officer ? 'light' : ['aksel', 'light', 'beard'][id % 3];
  const man = assets.person(near), rig = skeleton(man), { attach } = rig;
  const colours: Record<string, Fabric> = {
    Face: [id === 4 ? 0xe3b68e : 0xffeaea, face, 1, .78], Hands: officer ? [0x945e36, 'hide', 14, .28] : [0xf1dacc, face, 1, .93],
    Coat: [coat, 'wool', 3.5, .85], Facing: [officer ? 0x262822 : 0x9d2920, 'wool', 3, .6],
    Breeches: [trousers, 'wool', 3, 1.14], Boots: [0x382a22, 'hide', 2.4, .87],
  };
  man.traverse(o => {
    if (!(o instanceof T.SkinnedMesh)) return;
    // A fixed envelope includes all gestures. Avoid a skinning pass on the
    // CPU every time the camera moves between the standing marks.
    o.boundingSphere = new T.Sphere(new T.Vector3(0, .92, .07), 1.17);
    if (o.name === 'Face' && id !== 0) {
      o.geometry = o.geometry.clone();
      const p = o.geometry.getAttribute('position');
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
        const jaw = Math.exp(-(((y - 1.56) * 21) ** 2)), nose = Math.max(0, z - .149);
        p.setXYZ(j, x * (1 + .13 * jaw * Math.cos(3 * id)), y + .005 * jaw * Math.sin(2 * id), z + nose * .32 * Math.sin(4 * id));
      }
      o.geometry.computeVertexNormals();
    }
  });
  dress(man, colours, assets.maps, .26 + id * .159);
  attach('skull', portrait(id, hat, near));
  const seams = new Carving();
  for (const s of [-1, 1]) {
    seams.line([[.084 * s, 1.424, .043], [.139 * s, 1.423, .043], [.21 * s, 1.41, .040]], .0016, 0xb15b43, HIDE, 1, 12);
    if (officer) {
      seams.oval([.183 * s, 1.433, .009], [.068, .017, .057], 0x836032, METAL);
      for (let i = 0; i < 38; i++) {
        const a = i * .109 - 2.05, x = s * (.183 + .061 * Math.cos(a)), z = .009 + .056 * Math.sin(a);
        seams.line([[x, 1.438, z], [x + s * .008, 1.427, z], [x + s * .015, 1.388 + .005 * Math.sin(i), z]], .0027, i % 3 === 1 ? 0xb48a4c : 0x81663c, METAL, .88, 5);
      }
    }
    seams.oval([.096 * s, 1.44, .007], [.009, .004, .009], 0x98714b, METAL);
    for (let j = 0; j < 4; j++) {
      const y = 1.393 - j * .056, z = [.111, .129, .137, .126][j];
      seams.oval([.052 * s, y, z], [.009, .009, .0055], 0x9d7650, METAL);
    }
    seams.line([[0, 1.468, .097], [s * .036, 1.476, .091], [s * .067, 1.479, .072], [s * .084, 1.48, .032]], .0023, 0x852c23, HIDE, 1, 22);
  }
  attach('chest', new T.Mesh(seams.finish(), trim));
  return { man, ...rig };
}

// The legs hold the same stance while a person breathes. Fit both soles
// once in the standing pose. Spread the offset over knee and ankle so the
// boot still has a rigid toe and heel on the downhill side.
export function plantBoots(man: T.Object3D, bones: Record<string, T.Bone>) {
  man.updateMatrixWorld(true);
  const boots = man.getObjectByName('Boots') as T.SkinnedMesh;
  const p = boots.geometry.getAttribute('position'), foot = new T.Vector3();
  const gap = { L: Infinity, R: Infinity };
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > .08) continue;
    const side = p.getX(i) < 0 ? 'R' : 'L';
    boots.getVertexPosition(i, foot).applyMatrix4(boots.matrixWorld);
    gap[side] = Math.min(gap[side], foot.y - surfaceHeight(foot.x, foot.z));
  }
  for (const side of ['L', 'R'] as const) {
    for (const part of ['shin', 'foot']) {
      const joint = bones[part + side];
      joint.getWorldPosition(foot);
      foot.y -= (gap[side] + .002) * .5;
      joint.position.copy(joint.parent!.worldToLocal(foot));
    }
  }
}

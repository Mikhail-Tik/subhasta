import * as T from 'three';
import { dice } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';

// F-45's metre grid. The new crowns stop at the jambs of the original
// openings. The pitched porch stands on its two existing posts.
export function house(root: T.Group, assets: Wardrobe) {
  const rnd = dice(277), wood = new Batch(true), trim = new Batch(), glow = new Batch();
  const tint = ()=>[0x80614a, 0x765039, 0x614b3f, 0x856248, 0x674e38][Math.floor(rnd()*5)];
  const brown = 0x59402d, iron = 0x271d17, alder = 0x7f5942;
  const z = -5.49;
  for (let n = 0;n<14;n++) {
    const y = .114+.205*n;
    const ranges = [[-3.97, 3.96]];
    if (n>0 && n<11) ranges.splice(0, 1, [-3.97, -.39], [.59, 3.96]);
    if (n>=6 && n<=9) ranges.splice(0, 2, [-3.97, -2.63], [-1.77, -.39], [.59, 1.67], [2.53, 3.96]);
    for (const [l, r] of ranges) {
      const a = l-rnd()*.04, b = r+rnd()*.04;
      const h = .113+.006*rnd();
      wood.stick([a, y, z], [b, y+.006*rnd(), z], h, tint(), .112, 18);
      wood.stick([a, y-.095, z+.048], [b, y-.099, z+.047], .022, 0x4a3824, .017);
      for (let j = a;j<b-.15;j+=.05+.14*rnd()) {
        const top = y-.092+.011*rnd();
        wood.stick([j, top, z+.066], [j+.031, top-.043*rnd(), z+.07], .0055, 0x968157, .0011, 3);
      }
      for (let j = 0;j<5;j++) {
        const d = y+.068*(rnd()-.5), x = a+rnd()*(b-a)*.72;
        trim.stick([x, d, z+h], [Math.min(x+.086+.51*rnd(), b), d+.01*rnd(), z+h], .0011+.0026*rnd(), 0x251c11, .0006, 3);
      }
    }
    for (const x of [-3.74, 3.74]) {
      const front = -5.175+rnd()*.086;
      wood.stick([x, y, -11.63], [x, y, front], .12, tint(), .116, 14);
      for (let i = 0;i<3;i++) {
        const r = .03+.029*i;
        trim.add(new T.TorusGeometry(r, .0022, 3, 21), brown, [x, y, front+.001]);
      }
    }
  }
  // Split boards below the eaves, uneven fascia and two louvres.
  for (let i = -25;i<=25;i++) {
    const x = i*.16, h = 2.4-.565*Math.abs(x);
    wood.box([x, 2.89+h/2, -4.996], [.158, h+.02, .062], tint());
    trim.box([x-.077, 2.89+h/2, -4.961], [.012, h, .02], 0x30241e);
  }
  wood.box([0, 2.89, -4.94], [8.67, .19, .22], brown);
  for (const s of [-1, 1]) {
    for (let i = 0;i<4;i++) {
      const x = s*2.16;
      wood.box([x, 4.113+.036*i, -4.866-.092*i], [5.08, .146, .234], tint(), [0, 0, -s*(.506+.003*i)]);
    }
    wood.stick([s*4.29, 2.69, -4.91], [s*.01, 5.34, -4.91], .074, brown, .093);
    wood.box([s*.409, 3.73, -4.901], [.095, 1, .128], alder);
    for (let i = 0;i<15;i++) {
      const x = s*(.1+i*.29);
      trim.box([x, 5.129-.556*Math.abs(x), -4.74], [.038, .041, .024], iron);
    }
  }
  wood.box([0, 3.72, -4.944], [.79, .92, .054], 0x1a1210);
  for (let i = 0;i<7;i++) wood.box([0, 3.37+.112*i, -4.875], [.77, .09, .086], tint(), [-.32, 0, 0]);
  for (const y of [3.22, 4.22]) wood.box([0, y, -4.84], [1.04, .118, .18], alder);
  for (const x of [-2.2, 2.1]) {
    const cream = 0xc4a478;
    for (const s of [-1, 1]) {
      wood.box([x+s*.477, 1.634, -5.327], [.125, 1.16, .124], cream);
      trim.box([x+s*.497, 1.635, -5.254], [.028, 1.11, .025], 0x5b6556);
      for (const k of [-1, 1]) trim.box([x+s*.471, 1.635+k*.451, -5.238], [.079, .078, .044], cream, [0, 0, .785]);
      wood.box([x+s*.752, 1.635, -5.347], [.375, 1.022, .08], 0x51665e);
      for (const y of [1.27, 1.96]) {
        wood.box([x+s*.753, y, -5.286], [.398, .074, .056], 0x766347);
        trim.box([x+s*.654, y, -5.247], [.18, .038, .018], iron);
      }
      for (let j = 0;j<4;j++) trim.box([x+s*(.575+.104*j), 1.635, -5.302], [.009, 1, .011], 0x262821);
    }
    for (const [y, w, h] of [[1.134, 1.26, .098], [1.032, 1.07, .09], [2.15, 1.17, .14], [2.256, 1.29, .088], [2.312, 1.4, .056]]) {
      wood.box([x, y, -5.31], [w, h, .212], cream);
    }
    for (let i = -5;i<=5;i++) trim.box([x+i*.094, 2.166, -5.186], [.055, .049, .017], brown, [0, 0, .785]);
    for (let i = 0;i<3;i++) {
      const y = 1.339+i*.278;
      for (const s of [-1, 1]) glow.box([x+s*.194, y, -5.475], [.366, .251, .019], i===2 ? 0xffb852 : s===1 ? 0xffd283 : 0xffad46);
      trim.box([x, y-.133, -5.45], [.807, .028, .047], brown);
    }
    trim.box([x, 1.64, -5.45], [.031, .893, .049], brown);
    // The silhouettes of the balsams seen against the candlelight.
    for (const offset of x<0?[-.17, .175]:[.0]) {
      const a = x+offset;
      trim.stick([a, 1.201, -5.382], [a, 1.335, -5.382], .057, 0x572e17, .081, 15);
      for (let j = 0;j<15;j++) {
        const d = a+.18*(rnd()-.5), y = 1.33+.21*rnd();
        trim.stick([a, 1.31, -5.374], [d, y, -5.37], .004, 0x333119);
        trim.oval([d, y, -5.37], [.038, .015, .017], j%4===1 ? 0x903c26:0x34321b, [0, 0, 1.6*rnd()-.8]);
      }
    }
  }
  // Projecting canopy. Boards curl at the drip line and bear independently.
  for (const s of [-1, 1]) {
    const x = .1+s*.873;
    wood.stick([x, .295, -4.327], [x, 2.65, -4.33], .119, tint(), .108, 12);
    for (const y of [.38, .55, 1.21, 2.27, 2.41]) wood.stick([x, y, -4.327], [x, y+.069, -4.327], .138, brown, .144, 12);
    wood.stick([x, 2.04, -4.33], [x-s*.536, 2.551, -4.33], .074, brown);
    wood.stick([x, 1.93, -4.33], [x, 2.55, -5], .061, brown);
    wood.box([.1+s*.497, 1.334, -5.268], [.119, 2.04, .263], tint());
  }
  for (let j = -8;j<=8;j++) wood.box([.1+.169*j, 2.849-.045*(1-Math.abs(j)/8), -4.47], [.17, .072+.032*rnd(), 1.89+.12*rnd()], tint(), [.147, .017*rnd(), 0]);
  wood.box([.1, 2.56, -3.736], [2.905, .142, .145], brown, [0, 0, .012]);
  for (let j = 0;j<3;j++) {
    const y = .304-.102*j;
    for (let i = 0;i<2;i++) wood.box([.11, y, -4.188+.301*j+.147*i], [j===0?1.94:1.585, .052, .144], tint());
  }
  for (const [y, w, h, c] of [[4.546, .529, 1.79, 0xd2b797], [5.311, .668, .156, 0x814736], [5.53, .533, .27, 0x683e31], [5.691, .64, .096, 0x402b23]]) trim.box([-2.96, y, -9.4], [w, h, w], c);
  // Service gate towards the town, the far leaf resting against the fence.
  for (const x of [-9.98, -4.54]) {
    wood.stick([x, 0, -5.94], [x+.05, 2.82, -5.94], .163, brown, .14);
    wood.stick([x, 2.11, -5.94], [x+(x < -6 ? .68 : -.68), 2.83, -5.94], .086, brown);
  }
  wood.stick([-10.31, 2.795, -5.94], [-4.27, 2.72, -5.94], .14, brown, .114, 12);
  for (let i = 0;i<37;i++) {
    const h = 1.65+rnd()*.2;
    for (const x of [-10.17-i*.18, 4.03+i*.18]) wood.box([x, h/2, -5.68], [.174, h, .085], tint(), [0, .07*rnd(), .018*rnd()]);
  }
  for (let i = 0;i<13;i++) wood.box([-9.94+.097*i, .964, -5.85+.159*i], [.182, 1.88+.11*rnd(), .094], tint(), [0, -1.019, 0]);
  for (const y of [.36, 1.57]) wood.stick([-9.86, y, -5.91], [-8.69, y, -3.89], .059, brown);
  wood.stick([-9.86, .33, -5.91], [-8.69, 1.61, -3.89], .068, brown);
  // A rim with a missing section and three spokes snapped short.
  const centre: Point = [2.19, .56, -4.81];
  const ring = (a: number, r: number):Point=>[centre[0]+Math.sin(a)*r, centre[1]+Math.cos(a)*r, centre[2]-.23*Math.cos(a)*r];
  for (const [r, c] of [[.551, iron], [.512, alder]]) wood.line(Array.from({length:28}, (_, i)=>ring(.48+i*.206, r)), r === .551 ? .016 : .042, c, 42);
  for (let j = 0;j<14;j++) wood.stick(centre, ring(j*.449, j < 2 || j === 13 ? .246 : .51), .023, alder, .017);
  wood.stick([2.19, .56, -4.952], [2.19, .56, -4.647], .106, alder, .089);
  for (let i = 0;i<4;i++) {
    const x = -3.54-i*.129;
    trim.line([[x-.083, 1.05, -5.228], [x, 1.806, -5.252], [x+.09, 1.27, -5.205], [x+.06, .669, -5.188], [x-.04, .54, -5.13]], .017, i%2 ? iron:0x6b371d, 32, true);
    trim.add(new T.TorusGeometry(.078, .012, 6, 18), 0x946140, [x, .487, -5.13]);
  }
  cart(wood, trim);
  const finish = new T.MeshStandardMaterial({vertexColors:true, map:assets.maps.bark, normalMap:assets.maps['bark-NR'], normalScale:new T.Vector2(.37, .37), roughness:.91});
  finish.color.setRGB(1.62, 1.62, 1.62);
  wood.finish(root, finish);
  trim.finish(root);
  glow.finish(root, new T.MeshBasicMaterial({vertexColors:true, toneMapped:false}), false);
}

// A cart backed up against the paling. Luggage tied across the side rails,
// shafts resting on the rutted ground, straw caught in the bottom.
function cart(wood: Batch, gear: Batch) {
  const random = dice(33), rim = 0x35291e, plank = 0x946a45, rope = 0xa7895c;
  for (const sign of [-1, 1]) {
    const z = -3.57 + sign * .72;
    for (const x of [4.18, 5.73]) {
      for (const [r, t, c] of [[.491, .016, rim], [.454, .041, plank]]) {
        gear.add(new T.TorusGeometry(r, t, 8, 48), c, [x, .52, z]);
      }
      wood.stick([x, .52, z-.17], [x, .52, z+.17], .097, plank, .078, 12);
      for (let j = 0; j<12; j++) {
        const angle = j*Math.PI/6;
        wood.stick([x, .52, z], [x+.46*Math.cos(angle), .52+.46*Math.sin(angle), z], .023, plank, .015);
      }
    }
    wood.stick([4.37, .57, z], [1.56, .057, z+.071], .052, plank, .03, 12);
    for (let i = 0; i<3; i++) {
      wood.box([4.96, .786+i*.114, z-sign*(.22-.043*i)], [2.58, .109, .055], plank, [sign*.28, 0, 0]);
    }
    for (const x of [3.83, 4.63, 5.37, 6.02]) {
      wood.stick([x, .692, z-sign*.248], [x, 1.126, z-sign*.036], .03, rim);
    }
  }
  for (let i = 0; i<7; i++) wood.box([4.96, .693, -4.037+.152*i], [2.54, .079, .148], plank);
  for (let i = 0; i<710; i++) {
    const x = 3.66+2.08*random(), z = -4.1+1.04*random(), y = .751+.166*random();
    gear.stick([x, y, z], [x-.31*random(), y+.152*random(), z+.28*random()-.14], .005, i%3 ? 0xb98446 : rope, .002, 3);
  }
  for (let i = 0; i<3; i++) {
    const x = 4.35+i*.67, y = .991+.036*i;
    gear.oval([x, y, -3.56], [.44, .311, .517], i===1 ? 0x736853 : 0x948361, [.3, .14*i, .034]);
    for (const shift of [-.149, .149]) {
      const loop: Point[] = [];
      for (let j = 0; j<28; j++) {
        const a = Math.PI*j/14;
        loop.push([x+shift+.039*Math.sin(a), y+.331*Math.cos(a), -3.56+.523*Math.sin(a)]);
      }
      gear.line(loop, .014, rim, 36, true);
    }
  }
}

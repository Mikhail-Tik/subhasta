/** Two reconstructed (U) street vignettes. Dress follows the kaftan, sash and
 * kerchief silhouettes used in life.ts. Neither the colours, goods nor the
 * positions of individual people are observations from the historical plans. */
import { skirtShoes } from '../shared/walk';
import { B, Builder, horseBody, manArms, manHead, manLegs, P } from '../geometry';

function basket(b: Builder, x: number, y: number, z: number, bone: number) {
  b.cyl(.14, .19, .21, [x,y,z], bone, P.pack, 12);
  for (const k of [-1, 0, 1]) b.cyl(.18 + .02*k, .18 + .02*k, .013, [x,y+.09*k,z], bone, P.wood, 12);
  for (let j = 0; j < 6; j++) {
    b.ell([x + .11*Math.cos(j), y+.11, z + .10*Math.sin(j)], [.055,.052,.055], bone, j % 2 ? P.collar : P.metal, 7, 4);
  }
}

/** B-61 (24 Dec): what a person carries out of the burning town (reconstruction, U): a bundle of belongings tied in a shawl held
 *  at the side, a sack on the shoulder, a household's chest on the shoulder, a bundle of loot on the back. `shako`: a soldier's
 *  shako in place of the round hat (the looters of the occupied town are «солдаты разных частей», moscow_life.json). */
export type Burden = 'bundle' | 'sack' | 'chest' | 'back';
export function person(dress: boolean, load: boolean, o: { burden?: Burden; shako?: boolean } = {}) {
  const b = new Builder();
  if (dress) skirtShoes(b);
  else manLegs(b, 'near');
  manHead(b, 'hero');
  manArms(b, 'near');
  // Ease the shoulders down from the neck and give the sleeve a little room
  // around the hips. Move the hand and basket handle together.
  for (let i=0;i<b.bone.length;i++) {
    const bone=b.bone[i];
    if (bone===B.foreArmL || bone===B.foreArmR) {
      const k=3*i, t=Math.max(0,1.12-b.pos[k+1]);
      b.pos[k]+=(bone===B.foreArmR ? 1 : -1)*t*(load && bone===B.foreArmR ? .31 : .087);
      b.pos[k+1]-=t*.09;
    }
  }
  b.lathe([[.87,.18,.14],[1.04,.158,.118],[1.29,.187,.133,-.008],
    [1.38,dress?.19:.206,.113],[1.43,.157,.086],[1.46,.095,.077]], 0, B.torso, P.coat, 14);
  if (dress) {
    // Bound skirt, apron over the front, crossed fichu, tied kerchief.
    b.lathe([[.12,.34,.31],[.23,.34,.292],[.63,.273,.236],[.87,.222,.172],[1.11,.16,.126]], 0, B.tails, P.trousers, 18);
    for (const h of [.15,.2]) b.cyl(.345, .344, .014, [0,h,0], B.tails, P.cuffs, 18);
    b.box(.32,.69,.018,[0,.61,-.249], B.tails,P.cloth,[.76,1],.203);
    for (const y of [.30,.34]) b.box(.316,.016,.019,[0,y,-.252+(y-.61)*.206],B.tails,P.collar,[1,1],.203);
    // The shawl falls to a point behind the crossed front.
    b.lathe([[1.245,.2,.141],[1.377,.226,.141],[1.428,.187,.119],[1.465,.09,.085]],0,B.torso,load?P.cuffs:P.cloth,12,false,false);
    b.box(.047,.306,.022,[0,1.161,.134],B.torso,load?P.cuffs:P.cloth,[6.85,1],.038);
    b.ell([0,1.663,.017],[.113,.096,.123], B.head, P.headgear, 14,7);
    b.ell([0,1.586,.075],[.116,.129,.06], B.head, P.headgear);
    for (const s of [-1,1]) {
      b.cap([s*.081,1.65,-.036],[0,1.486,-.078],.025,.017,B.head,P.headgear);
      b.cap([s*.132,1.427,-.074],[-s*.027,1.223,-.13],.058,.026,B.torso,P.cloth,9,1);
    }
  } else {
    b.lathe([[.46,.29,.244],[.83,.22,.178],[1.03,.17,.12]], 0, B.tails,P.coat,14);
    b.lathe([[.955,.198,.15],[1.028,.185,.132]], 0, B.torso,P.belts,14);
    if (o.shako) {
      /* a shako: a tall felt cylinder widening a little to the top, its peak, its plate and its pompon */
      b.cyl(.118,.104,.205,[0,1.775,0],B.head,P.headgear,14);
      b.cyl(.121,.121,.016,[0,1.874,0],B.head,P.belts,14);
      b.box(.17,.012,.075,[0,1.684,-.12],B.head,P.belts,[1,1],-.32);
      b.box(.07,.075,.008,[0,1.77,-.112],B.head,P.metal);
      b.ell([0,1.905,-.02],[.03,.04,.03],B.head,P.plume,8,4);
    } else {
      b.cyl(.175,.173,.022,[0,1.667,0],B.head,P.headgear,18);
      b.cyl(.109,.097,.127,[0,1.73,0],B.head,P.headgear,14);
      b.cyl(.11,.108,.019,[0,1.694,0],B.head,P.belts,14);
    }
    b.ell([0,1.594,.057],[.088,.089,.073],B.head,P.plume,12,7);
    for (const s of [-1,1]) b.ell([s*.071,1.62,-.019],[.02,.056,.044],B.head,P.plume,8,4);
    b.ell([0,1.484,-.048],[.067,.077,.051],B.head,P.plume);
    b.cyl(.102,.085,.056,[0,1.454,0],B.torso,P.cloth);
    for (const side of [-1,1]) {
      b.box(.041,.32,.019,[side*.073,1.241,-.117],B.torso,P.coat,[1.49,1],.024,-.34*side,-.27*side);
      b.box(.042,.22,.012,[.151+side*.019,.892,-.109],B.tails,P.belts,[1.26,1],.25,-.4,side*.17);
    }
    for (let k=0;k<5;k++) b.ell([.044,1.079+.069*k,-.122],[.01,.01,.012],B.torso,P.metal,6,4);
  }
  if (o.burden === 'bundle') {
    /* a shawl's four corners knotted over what was snatched up, carried in the right hand */
    b.ell([.44,.6,-.02],[.2,.17,.17],B.foreArmR,P.cloth,12,6);
    b.ell([.42,.78,-.02],[.06,.05,.05],B.foreArmR,P.cloth,8,4);
  } else if (o.burden === 'sack') {
    b.ell([.13,1.47,.06],[.15,.14,.3],B.torso,P.pack,12,6);
    b.ell([.13,1.47,-.26],[.07,.06,.07],B.torso,P.pack,8,4);
  } else if (o.burden === 'chest') {
    /* a small iron-bound chest on the right shoulder */
    b.box(.5,.26,.32,[.1,1.62,.03],B.torso,P.wood);
    for (const s of [-1,1]) b.box(.03,.27,.33,[.1+s*.17,1.62,.03],B.torso,P.steel);
    b.box(.06,.05,.012,[.1,1.66,-.135],B.torso,P.metal);
  } else if (o.burden === 'back') {
    b.ell([0,1.18,.27],[.25,.29,.16],B.torso,P.cloth,12,6);
    b.cap([-.14,1.42,-.06],[-.12,1.0,.2],.012,.012,B.torso,P.belts,5);
    b.cap([.14,1.42,-.06],[.12,1.0,.2],.012,.012,B.torso,P.belts,5);
  }
  if (load) {
    basket(b,.47,.63,-.01,B.foreArmR);
    for (const s of [-1,1]) b.cap([.443,.73,s*.14],[.303,.804,-.01],.012,.012,B.foreArmR,P.wood,5);
  }
  return b;
}

function trunk(b: Builder, x: number, y: number, z: number) {
  b.box(.84,.403,.54,[x,y,z],B.root,P.wood);
  b.box(.865,.078,.565,[x,y+.168,z],B.root,P.pack);
  for (const s of [-1,1]) b.box(.052,.422,.58,[x+s*.305,y,z],B.root,P.steel);
  b.box(.094,.117,.021,[x,y+.097,z+.288],B.root,P.metal);
}

export function goods(moscow: boolean) {
  const b = new Builder();
  if (moscow) {
    // Packing up a household, not business as usual in September.
    trunk(b,0,.21,0);
    trunk(b,-.06,.627,.04);
    b.ell([.67,.27,0],[.26,.30,.26],B.root,P.cloth,12,6);
    b.cyl(.05,.108,.18,[.67,.57,0],B.root,P.cloth);
    b.cyl(.08,.08,.05,[.67,.528,0],B.root,P.wood);
  } else {
    for (const s of [-1,1]) for (const t of [-1,1]) b.box(.068,.795,.072,[s*.73,.39,t*.275],B.root,P.wood);
    b.box(1.77,.074,.758,[0,.793,0],B.root,P.wood);
    b.box(1.71,.027,.80,[0,.841,0],B.root,P.cloth);
    for (let i = 0; i < 2; i++) {
      const z = i ? .405 : -.405;
      b.box(1.71,.25,.024,[0,.73,z],B.root,P.cloth);
      for (const y of [.647,.676]) b.box(1.712,.014,.026,[0,y,z],B.root,P.collar);
      basket(b,.56,.968,.2-z*.42,B.root);
      for (let j=0;j<3;j++) b.ell([-.61+.343*j,.937,z*.368],[.166,.094,.123],B.root,P.pack,12,6);
    }
  }
  return b;
}

/** Stationary dray. The horse breathes, lowers its head and flicks its tail. */
export function dray(moscow: boolean) {
  const b = new Builder();
  horseBody(b,'near',{tack:'team'});
  const r = .463;
  for (const s of [-1,1]) {
    b.cap([s*.4,1.09,-.52],[s*.49,.719,1.29],.035,.043,B.root,P.wood);
    b.cap([s*.4,1.09,-.52],[s*.185,1.474,-.59],.048,.038,B.root,P.belts);
    for (let j = 0; j < 3; j++) b.box(.055,.125,2.19,[s*(.50+j*.036),.87+j*.154,2.264],B.root,j%2 ? P.pack : P.wood);
    for (const z of [1.515,3.014]) {
      const x = s*.662;
      b.wheel(r,.07,[x,r,z],B.root,P.steel,32,false);
      b.wheel(r-.016,.081,[x,r,z],B.root,P.wood,32,false);
      b.wheel(.097,.168,[x,r,z],B.root,P.wood);
      for(let j=0;j<6;j++) b.box(.04,.036,2*r,[x,r,z],B.root,P.wood,[1,1],j*Math.PI/6);
    }
  }
  for (const z of [1.515,3.014]) {
    b.wheel(.065,1.533,[0,r,z],B.root,P.steel);
    b.box(1.046,.235,.19,[0,.61,z],B.root,P.wood);
  }
  b.box(1.074,.105,2.24,[0,.751,2.254],B.root,P.wood);
  for (const z of [1.45,2.13,2.79]) {
    trunk(b,0,1.015,z);
    if (moscow) b.ell([0,1.329,z],[.484,.278,.34],B.root,P.cloth,10,6);
    else b.cyl(.254,.293,.275,[0,1.347,z],B.root,P.pack,12);
  }
  return b;
}

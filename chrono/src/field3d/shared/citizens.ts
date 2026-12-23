/* Paris, July 1789. The rig and metre scale belong to field3d/geometry. Clothes,
 * places in the crowd and times of the street routines are interpretations (U),
 * not portraits, a census, uniform plates or evidence of someone's presence at
 * 15:30. No later national tricolour, red liberty caps or 1793 uniforms here. */
import * as THREE from 'three';
import { B, Builder, JOINT, manHead, manLegs, P } from '../geometry';
import { onHead } from './manform';
import { exchange, skirtShoes, SKIRT_STRIDE, STRIDE, WALK_GLSL } from './walk';
import { alignWinding } from './procession';
import { characterFinish } from './finish';

type Role = 'coat' | 'artisan' | 'apron' | 'basket' | 'fruit' | 'guard' | 'staff' | 'banner' | 'carrier' | 'press' | 'cleric' | 'governor' | 'speaker';
type Point = [number, number, number];
const linen = 0xeee1c2, felt = 0x2e2729, skin = 0xc58966, brass = 0xd2a85b, wood = 0x785035;
const madder = 0x9e3930, indigo = 0x27446c, ivory = 0xfff5d9, hair = 0x50372b;
const dyes = [0x722f38, 0x556244, 0x85513e, 0x354e7a, 0xb7894c, 0x9f5938, 0x2e6566, 0x372f42, 0x84607a, 0xd1b385];
const dye = -1; // the colour chosen per instance

// Keep the hat, coat tails, apron, dye and moving limbs recognisable beyond
// the first ranks. Named people and hand props always use the full cut.
function costume(role: Role, far: boolean): Builder {
  const b = new Builder();
  const market = role === 'apron' || role === 'basket', official = role === 'governor', cleric = role === 'cleric';
  const formal = official || role === 'coat' || role === 'guard', uniform = role === 'guard' || official;
  const hero = official || role === 'speaker' || role === 'coat' || role === 'press' || role === 'artisan';
  const sleeve = market ? (role === 'basket' ? 0x7d4033 : 0x564047) : cleric ? 0x26232b : role === 'carrier' ? linen : dye;
  const trim = uniform ? madder : cleric ? sleeve : linen;
  const braid = official ? brass : uniform ? ivory : 0x765039;
  const body = B.torso, head = B.head;
  manHead(b, far ? 'far' : hero ? 'hero' : 'near');
  if (market || cleric) skirtShoes(b, far);
  else manLegs(b, far ? 'far' : 'near');
  for (let i = 0; i < b.part.length; i++) {
    const part = b.part[i], bone = b.bone[i];
    if (part === P.skin) b.part[i] = skin;
    if (part === P.hide) b.part[i] = hair;
    if (part === P.trousers) b.part[i] = uniform ? linen : formal ? 0x614942 : 0x594638;
    if (part === P.boots) b.part[i] = (bone === B.shinL || bone === B.shinR) && !uniform ? 0xcac2ac : felt;
  }
  if (far) {
    b.lathe([[.87,.19,.13], [1.4,.2,.12], [1.47,.1,.08]], 0, body, sleeve, 6);
    if (market) {
      b.lathe([[.09,.31,.26], [1.03,.17,.13]], 0, B.tails, dye, 7);
      b.box(.329,.694,.016, [0,.655,-.214], B.tails, linen, [.67,1], .153);
      b.ell([0,1.656,.026], [.125,.1,.135], head, linen, 6, 3);
    } else {
      b.lathe([[1.638,.181,.171], [1.685,.174,.16], [1.764,.103,.1]], 0, head, felt, 6);
      b.box(.147,.42,.037, [0,1.241,-.117], body, 0xcdb387);
      if (formal) b.box(.325,.556,.064, [0,.701,.125], B.tails, dye, [1,1], -.178);
    }
    for (const s of [-1, 1]) {
      const elbow: Point = [s*.231,1.146,-.023];
      b.cap([s*.19,1.41,0], elbow, .072,.06, s < 0 ? B.upperArmL : B.upperArmR, sleeve, 4, 0);
      b.cap(elbow, [s*.229,.87,-.097], .055,.044, s < 0 ? B.foreArmL : B.foreArmR, sleeve, 4, 0);
    }
    return b;
  }
  for (const s of [-1, 1]) {
    if (!hero) {
      const eye = onHead(5.5, 19.5, -.001).p, brow = onHead(14, 21, .001).p;
      b.ell([s * eye[0], eye[1], eye[2]], [.0105, .005, .004], head, felt, 4, 2);
      b.box(.03, .005, .007, [s * brow[0], brow[1], brow[2]], head, hair, [1, 1], .2, s * .34, -.08 * s);
    } else {
      b.ell([.07 * s, 1.621, -.042], [.019,.045,.025], head, official ? linen : hair, 6, 4);
    }
    if (!market && !cleric) b.box(.044, .012, .033, [.095 * s, .084, -.11], s < 0 ? B.footL : B.footR, brass);
    if (!market && !cleric) {
      const k = uniform ? felt : 0x614942;
      b.lathe([[.33, .059, .061], [.367, .064, .065], [.405, .061, .066]],
        s * .095, s < 0 ? B.shinL : B.shinR, k, 7);
    }
  }
  b.box(.034, .005, .006, onHead(-33.5, 0, -.001).p as Point, head, 0x88503a);
  // Hair, linen coif, tied queue, round felt hat or a cocked hat with a bound edge.
  b.ell([0, 1.619, .027], [.092, .098, .092], head, official ? 0xbab1a2 : hair, 9, 5);
  if (market) {
    b.ell([0, 1.671, .028], [.111, .086, .127], head, ivory, 9, 5);
    b.lathe([[1.628, .122, .125, .019], [1.665, .103, .113, .019]], 0, head, linen, 12);
    b.ell([0, 1.598, .102], [.077, .066, .064], head, linen, 7, 4);
    for (const s of [-1, 1]) {
      b.cap([s*.094,1.642,.019], [s*.047,1.47,.113], .015,.01, head, linen, 5, 0);
      b.ell([s*.045,1.591,.15], [.053,.024,.019], head, madder, 6, 3);
    }
    if (role === 'basket') {
      b.lathe([[1.684,.221,.212,.02], [1.697,.212,.207,.02], [1.706,.11,.117,.024], [1.774,.091,.095,.024]], 0, head, 0xc88d46, 14);
      b.lathe([[1.706,.118,.12,.024], [1.73,.11,.112,.024]], 0, head, madder, 12, false, false);
    }
  } else if (role === 'speaker') {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      b.ell([s * .073, 1.663 - i * .036, -.038 + i * .035], [.043, .045, .052], head, 0x422921, 7, 4);
    }
    b.ell([0, 1.55, .106], [.09, .088, .047], head, hair, 7, 4);
  } else if (!cleric) {
    b.cap([0, 1.579, .102], [0, 1.4, .142], .029, .02, head, official ? 0xbab1a2 : hair, 6, 1);
    b.box(.077, .023, .023, [0, 1.507, .128], head, felt);
    if (formal || role === 'banner') {
      b.ell([0, 1.69, 0], [.116, .076, .127], head, felt, 10, 5);
      for (const angle of [0, 2.094, -2.094]) {
        const x = Math.sin(angle), z = Math.cos(angle);
        b.box(.37, .097, .019, [x * .104, 1.702, z * .104], head, felt, [1.16, 1], .33, angle);
        b.box(.425, .012, .021, [x * .12, 1.75, z * .12], head, braid, [1, 1], .33, angle);
      }
      b.ell([.122, 1.721, -.057], [.024, .036, .034], head, uniform ? linen : madder, 6, 4);
    } else if (role !== 'staff') {
      b.lathe([[1.633, .186, .198], [1.649, .186, .198], [1.654, .109, .119], [1.769, .092, .102]], 0, head, role === 'carrier' ? 0x986a41 : felt, 10);
      b.lathe([[1.652, .112, .122], [1.683, .108, .118]], 0, head, 0x77523b, 10, false, false);
    }
  }

  // Close-fitting bodice or sleeved coat and open fronts over the waistcoat.
  b.lathe([[.873, .197, .133], [1.028, .148, .108], [1.29, .181, .129], [1.401, .208, .112], [1.463, .116, .077]], 0, body, sleeve, 10);
  if (market || cleric) {
    b.lathe([[.092, .31, .259], [.45, .266, .224], [.901, .196, .157], [1.05, .155, .112]], 0, B.tails, cleric ? sleeve : dye, 12);
    if (market) {
      b.box(.329, .694, .016, [0, .655, -.214], B.tails, linen, [.67, 1], .153);
      for (const y of [.328,.352]) b.box(.33, .012, .019, [0,y,-.269], B.tails, indigo, [1,1], .153);
      for (const s of [-1, 1]) {
        b.ell([s*.06,.97,.143], [.071,.036,.041], body, linen, 6, 3);
        b.box(.05,.308,.018, [s*.073,.813,.185], B.tails, linen, [.8,1], -.16, 0, s*.16);
      }
      b.lathe([[1.203,.184,.14,.014],[1.35,.228,.145],[1.42,.206,.126],[1.465,.093,.08]],0,body,role === 'basket' ? madder : sleeve,10,false,false);
      b.box(.074,.185,.023,[0,1.159,.14],body,linen,[2.8,1],.104);
      b.lathe([[.944, .193, .155], [1.013, .175, .139]], 0, body, linen, 10, false, false);
      for (const s of [-1, 1]) b.box(.101, .303, .032, [s * .079, 1.317, -.094], body, linen, [1.06, 1], .23, s * -.3, s * -.48);
    } else {
      b.box(.119, .104, .022, [0, 1.418, -.099], body, ivory);
      b.lathe([[.995, .164, .121], [1.07, .16, .121]], 0, body, 0x44323a, 9);
    }
  } else {
    b.box(.154, .383, .023, [0, 1.198, -.12], body, uniform ? ivory : 0xbc9764, [1.13, 1]);
    b.lathe([[1.418, .112, .097], [1.499, .083, .078]], 0, body, trim, 9);
    b.box(.06, .113, .037, [0, 1.392, -.117], body, role === 'speaker' ? 0x598051 : linen, [1.6, 1], .198);
    if (role === 'artisan' || role === 'speaker') {
      for (const s of [-1, 1]) {
        b.box(.045,.314,.029, [s*.086,1.223,-.123], body, dye, [1.2,1], .022, -s*.28, -s*.173);
        b.ell([s*.04,1.418,-.124], [.054,.022,.016], body, linen, 7, 3);
      }
      b.box(.055,.215,.018, [.156,.919,-.102], body, madder, [1.2,1], -.07,-.5,.24);
      b.box(.072,.15,.021, [.18,.942,-.09], body, madder, [1.2,1], -.08,-.45,.55);
    }
    for (let i = 0; i < 4; i++) b.ell([.013, 1.057 + i * .075, -.134], [.009, .01, .005], body, brass, 4, 2);
    if (formal) {
      for (const s of [-1, 1]) {
        b.box(.164, .556, .04, [s * .091, .701, .126], B.tails, dye, [1.13, 1], -.178, s * .28);
        b.box(.065, .34, .029, [s * .088, 1.241, -.129], body, trim, [1.23, 1], .082, -s * .253, -s * .177);
        b.box(.118,.043,.025, [s*.151,.904,-.092], body, dye, [.86,1], 0,-s*.53,-s*.18);
        b.ell([s*.126,.903,-.122], [.009,.01,.006], body, brass, 4, 2);
      }
    }
    if (uniform) {
      b.box(.07, .563, .022, [0, 1.205, -.156], body, linen, [1, 1], 0, 0, -.63);
      b.box(.07, .563, .022, [0, 1.205, .123], body, linen, [1, 1], 0, 0, -.63);
      if (official) for (const s of [-1, 1]) b.ell([s * .192, 1.452, 0], [.081, .028, .088], body, brass, 8, 4);
    } else {
      b.lathe([[.955, .172, .138], [1.012, .165, .137]], 0, body, role === 'artisan' ? madder : wood, 9);
    }
  }
  // Bent or outstretched sleeves. Props share their hand's motion group.
  for (const s of [-1, 1]) {
    const carrying = role === 'basket' || role === 'carrier' || role === 'fruit';
    const raised = s > 0 && (role === 'press' || role === 'speaker' || role === 'artisan');
    const pole = s > 0 && (role === 'guard' || role === 'staff' || role === 'banner');
    const arm = carrying || pole ? body : s > 0 ? B.upperArmR : B.upperArmL;
    const forearm = raised || carrying || pole || role === 'press' ? arm : s > 0 ? B.foreArmR : B.foreArmL;
    const elbow: Point = raised ? [.249, 1.382, -.267] : [s * .231, 1.146, carrying || pole ? -.132 : -.023];
    let hand: Point = [s * .229, .869, -.097];
    if (role === 'basket') hand = [s * .205, 1.05, -.357];
    if (role === 'fruit') hand = [s * .262, 1.063, -.328];
    if (role === 'carrier') hand = [s * .458, 1.27, -.03];
    if (pole) hand = [.276, 1.209, -.39];
    if (raised) hand = role === 'artisan' ? [.269, 1.465, -.535] : [.283, 1.588, -.439];
    if (role === 'press' && s < 0) hand = [-.148, 1.178, -.275];
    const cuff = hand.map((v, i) => v * .72 + elbow[i] * .28) as Point;
    const wrist = hand.map((v, i) => v * .895 + elbow[i] * .105) as Point;
    b.cap([s * JOINT.shoulderR[0], JOINT.shoulderR[1], 0], elbow, .067, .052, arm, sleeve, 7, 1);
    b.cap(elbow, cuff, .049, .046, forearm, sleeve, 6, 1);
    b.cap(cuff, wrist, .052, .042, forearm, trim, 6, 0);
    b.ell(hand, [.041, .046, .043], forearm, skin, 6, 4);
    b.ell([hand[0]-.03*s, hand[1]+.008, hand[2]-.013], [.019,.026,.021], forearm, skin, 5, 3);
  }
  if (role === 'fruit') {
    b.box(.499,.034,.328, [0,.976,-.33], body, wood);
    for (const s of [-1,1]) {
      b.box(.497,.097,.02, [0,1.034,-.33+s*.163], body, 0xaf783e);
      b.box(.022,.096,.328, [s*.24,1.034,-.33], body, wood);
    }
    for (let i=0; i<5; i++) for (let j=0; j<3; j++) {
      const fruit = (i+j)%3 === 0 ? 0xd49d35 : j === 1 ? 0x9daa43 : madder;
      b.ell([(i-2)*.09,1.068+.012*(i%2),-.33+(j-1)*.095], [.046,.044,.048], body, fruit, 7,4);
    }
  }
  if (role === 'press') {
    b.box(.183, .04, .208, [-.147, 1.228, -.277], B.upperArmL, linen, [1, 1], -.22);
    b.box(.225, .276, .009, [.281, 1.711, -.432], B.upperArmR, ivory, [1, 1], .017);
    for (let i = 0; i < 6; i++) b.box(.172, i === 0 ? .02 : .006, .014, [.281, 1.807 - .029 * i, -.432], B.upperArmR, wood);
  }
  if (role === 'basket') {
    b.lathe([[.896, .157, .124, -.318], [1.055, .218, .173, -.318]], 0, body, wood, 10);
    b.lathe([[1.023, .213, .174, -.318], [1.058, .225, .185, -.318]], 0, body, 0xbc8243, 10);
    for (const s of [-1, 1]) {
      b.ell([s * .084, 1.082, -.318], [.081, .076, .142], body, 0xd99543, 9, 5);
      for (let k = -1; k <= 1; k++) b.box(.093, .019, .013, [s * .084, 1.151 - .009 * Math.abs(k), -.318 + .06 * k], body, 0xf7cc8f, [1,1], 0, .29);
    }
  }
  if (role === 'carrier') {
    b.box(1.02, .054, .066, [0, 1.473, .042], body, wood);
    for (const s of [-1, 1]) {
      const x = .485 * s;
      b.cap([x, 1.47, .04], [x, .67, .01], .012, .012, body, wood, 5, 0);
      b.lathe([[.389, .123, .123], [.676, .16, .16]], x, body, 0x97603d, 10);
      for (const [y, r] of [[.428, .134], [.633, .16]]) b.lathe([[y, r, r], [y + .024, r, r]], x, body, felt, 10, false, false);
      b.lathe([[.674, .147, .147], [.681, .147, .147]], x, body, 0x78918b, 9);
    }
  }
  // Non-functional silhouette props, no mechanism or firing sequence.
  if (role === 'guard') {
    b.cap([.255, .131, -.274], [.282, 1.822, -.448], .042, .018, body, wood, 6, 0);
    b.cap([.282, 1.82, -.448], [.287, 2.13, -.476], .017, .002, body, 0x858784, 5, 0);
  }
  if (role === 'staff' || role === 'banner') {
    b.cap([.268, .01, -.388], [.288, 2.774, -.39], .018, .016, body, wood, 6, 0);
    if (role === 'staff') b.cap([.288, 2.766, -.39], [.288, 3.03, -.39], .033, .001, body, 0x93928b, 5, 0);
    else for (let i = 0; i < 11; i++) {
      // One torn, unmarked length of cloth. No flag or national colours.
      const split = Math.max(0, i-6)*.018;
      for (const side of [-1,1]) {
        b.box(.098, .1-split, .012, [.329+i*.09, 2.633+side*(.049+split*.5)-.018*i, -.39], B.root, dye);
      }
    }
  }
  return b;
}

function geometry(b: Builder): THREE.BufferGeometry {
  const geo = b.geometry(), rgb = new THREE.Color(), colors: number[] = [];
  alignWinding(geo);
  for (const part of b.part) {
    rgb.setHex(part === dye ? 0 : part);
    colors.push(rgb.r, rgb.g, rgb.b);
  }
  geo.deleteAttribute('part');
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}

// A single programme. Body movement shared by all meshes, no per-actor material
// or skeleton. The head turns independently, opposite arms counter the stride.
function streetCloth(): THREE.MeshLambertMaterial {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
    shader.vertexShader = /* glsl */ `
      ${WALK_GLSL}
      attribute float bone;
      attribute vec4 motion;
      attribute vec4 pose;
      attribute vec4 stance;
      mat2 rotation2(float a) {
        float c=cos(a), s=sin(a);
        return mat2(c, s, -s, c);
      }
    ` + shader.vertexShader
      .replace('#include <color_vertex>', 'vColor=vec4(color.r==0.0 ? instanceColor : color,1.0);')
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        vec3 objectNormal=normal;
        vec3 point=position;
        float phase=6.2831853*motion.x, stride=motion.y;
        vec2 beat=vec2(cos(phase),sin(phase))*stride;
        float swingAngle=.193*beat.x+.053*beat.y;
        float dip=pelvisDip(stride,cos(phase));
        if(bone==${B.head}.0) {
          point.y+=max(0.,point.y-1.637)*stance.x*.155;
          point.xz*=1.+.108*stance.x*smoothstep(1.615,1.65,point.y);
          mat2 nod=rotation2(pose.z-.022*beat.x);
          point.yz=nod*(point.yz-vec2(1.47,0.0))+vec2(1.47,0.0);
          objectNormal.yz=nod*objectNormal.yz;
          mat2 look=rotation2(motion.z);
          point.xz=look*point.xz;
          objectNormal.xz=look*objectNormal.xz;
        } else if(bone>=${B.upperArmL}.0 && bone<=${B.foreArmR}.0) {
          bool left=bone<=${B.foreArmL}.0;
          if(bone==${B.foreArmL}.0 || bone==${B.foreArmR}.0) {
            mat2 fold=rotation2((left ? pose.x : pose.y)+(left ? -1. : 1.)*(.059*beat.x+.092*beat.y));
            vec2 elbow=vec2(1.146,-.023);
            point.yz=fold*(point.yz-elbow)+elbow;
            objectNormal.yz=fold*objectNormal.yz;
          }
          mat2 swing=rotation2(left ? -swingAngle : swingAngle+motion.w);
          point.yz=swing*(point.yz-vec2(1.41,0.0))+vec2(1.41,0.0);
          objectNormal.yz=swing*objectNormal.yz;
        } else if(stepLeg(point,objectNormal,bone,motion.x,stride,dip)) {
          float spread=mix(.029+.023*stance.x,-.036,smoothstep(.0,.35,stride));
          point.xz+=sign(point.x)*vec2(spread,-stance.y)*(1.-smoothstep(.08,.94,point.y));
        } else if(bone==${B.tails}.0) {
          point.z+=(.06*beat.x-.025*beat.y)*(1.-point.y)*clamp(3.*point.x,-1.,1.);
        } else if(bone==${B.root}.0) {
          point.z+=.08*(point.x-.29)*sin(22.*motion.w+8.*point.x);
        }
        balanceBody(point,objectNormal,beat,stance.w,pose.w,stance.z);
        point.y-=dip;
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed=point;');
    characterFinish(shader, false);
  };
  return material;
}

type Actor = {
  role: Role;
  x: number; z: number; y: number;
  yaw: number; size: number; tint: number; seed: number;
  name?: string;
  range?: number; // metres on a quiet walking line along z
  queue?: number;
  pair?: number; // opposite signs mark each speaker
  attendance?: number;
};

function casting(bastille: boolean): Actor[] {
  const actors: Actor[] = [];
  let seed = 1789;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const add = (role: Role, x: number, z: number, yaw: number, options: Partial<Actor> = {}): void => {
    actors.push({
      role, x, z, yaw, y: 0, size: .93 + .13 * random(), seed: 6.28 * random(),
      tint: role === 'guard' ? indigo : dyes[Math.floor(random() * dyes.length)], ...options,
    });
  };
  if (bastille) {
    add('governor', 4, -17.1, 3.62, { name: 'launay', y: 23.4, tint: 0x29344f, size: 1 });
    add('coat', -2.3, 12.8, -.53, { name: 'thuriot', tint: 0x3b665c, size: 1 });
    add('artisan', 1.65, 11.3, .4, { name: 'hulin', tint: 0x8d3d2f, size: 1.06 });
    add('speaker', -5.8, 25.5, -1.09, { name: 'desmoulins', tint: 0x3e4057, size: 1 });
    add('guard', 1.03, 1.65, -.27, { name: 'sentry', range: 1.1 });
    add('guard', -1.02, 1.62, .29, { range: 1.1 });
    add('guard', -2.1, -14.9, 3.49, { y: 23.4 });
    add('guard', -4.5, -14.9, 2.82, { y: 23.4 });
    add('banner', -3.45, 15.8, .16, { tint: 0xb14234 });
    add('banner', 10.47, 15.64, .55, { tint: 0xb0803f });
    add('basket', -13.4, 22.5, -1.47, { name: 'bread', tint: 0x9e4b36, size: 1 });
    for (let i = 0; i < 10; i++) add(i % 3 ? 'apron' : 'coat', -12.65 + .207 * i, 23.57 + i * .812, .79 - i * .062, { queue: i });
  } else {
    add('cleric', -2.41, 5.83, -1.48);
    add('cleric', -1.54, 5.62, 2.24);
    add('cleric', -7.36, 15, -.15, { range: 6 });
    add('basket', -4.66, 11.27, -2.83, { name: 'bread' });
  }
  add('press', 11.4, 24.5, 1.18, { name: 'press', tint: 0x55634e, size: 1 });
  add('carrier', -8.5, 28, 0, { name: 'carrier', range: 10, tint: 0x66483a, size: 1 });
  add('carrier', 12.91, 30, 0, { range: 9 });
  add('apron', -3.8, 32, 0, { range: 5 });
  add('coat', 1.9, 39, 0, { range: 8 });
  if (bastille) {
    // Keep walkers in parallel lanes, clear of the turns of the cart and the
    // line of sight from the bridge. A vendor calls to the people in line.
    add('fruit', 11.33, 27.43, 1.68, { tint: 0x9b462e });
    add('basket', 10.27, 26.9, -2.07, { tint: 0x406d70 });
    add('fruit', -10.26, 20.83, -.71, { tint: 0x475d59 });
    add('guard', 2.02, 25.64, -.32, { range: 4.32 });
    add('basket', -1.87, 30.91, 0, { range: 4.11, tint: 0x305575 });
    add('apron', -5.01, 36.56, 0, { range: 5.34, tint: 0x9b3f39 });
    add('coat', 10.12, 33.94, 0, { range: 5.36, tint: 0x674888 });
    add('artisan', -6.18, 41, 0, { range: 8.5 });
    // Small knots of listeners turn towards one another as well as the gate.
    add('apron', 2.4, 13.72, .97, { tint: 0x954438 });
    add('coat', 1.48, 13.04, -2.29, { tint: 0x977746 });
    add('guard', 1.46, 15.97, -.92);
    add('artisan', -1.52, 14.52, 1.21, { tint: 0x2d5958 });
    add('basket', -3.82, 16.93, -1.99, { tint: 0x7a3c45 });
  }
  // Seeded, separated groups leave the bridge and camera axis, cart lane,
  // barricades, bakery queue, water-carrier route and horse team unobstructed.
  function group(x: number, z: number, width: number, depth: number, count: number, rally = false) {
    for (let i = 0, attempts = 0; i < count && attempts < 160; attempts++) {
      const px = x + width * random(), pz = z + depth * random();
      // Leave a continuous sightline through the crowd to the entrance.
      if (Math.abs(px) < 1.27 && pz < 44) continue;
      if (bastille && ((px < -3 && pz < 15.4) || Math.hypot(px + 4.4, pz - 24.7) < 1.61
          || Math.hypot(px + 2.3, pz - 12.8) < 1.68)) continue;
      if (actors.some(a => Math.hypot(a.x - px, Math.max(0, Math.abs(a.z - pz) - (a.range ?? 0))) < (a.role === 'carrier' ? 1.01 : .89))) continue;
      const choice = random();
      const role = rally && choice < .17 ? 'guard' : rally && choice < .31 ? 'staff' : choice < (rally ? .54 : .39) ? 'apron' : choice < .78 ? 'coat' : 'artisan';
      const turn = random();
      const angle = rally && turn < .79 ? Math.atan2(px, pz-7) + 2.3*turn-.93 : 6.28*random();
      add(role, px, pz, angle);
      i++;
    }
  }
  if (bastille) {
    group(-4.45, 13.6, 3.79, 8, 13, true);
    group(.72, 13.1, 1.49, 7.63, 8, true);
    group(-7.46, 15.82, 3.24, 5.92, 12, true);
    group(9.65, 13.63, 3.28, 7.12, 13, true);
    group(-13.3, 14, 3.38, 5.97, 11);
    group(-7.3, 23.42, 5.56, 5.66, 12);
    group(-12.27, 31.13, 9.47, 12, 22);
    group(9.63, 27.86, 2.6, 14.15, 13);
    group(-10.6, 44.24, 18.44, 15.77, 32);
    group(9.23, 21.4, 2.24, 5.35, 7);
    group(-2.6, 22.03, 1.37, 3.77, 4);
    group(-11.61, 37.28, 19.43, 5.87, 18);
  } else {
    group(9.75, 14, 2.46, 19, 11);
    group(-5.73, 8.7, 4.22, 7, 8);
    group(-6.4, 22.34, 4.8, 18, 12);
  }
  // Turn neighbours towards each other. A pair arrives and leaves together.
  const social = actors.filter(a => !a.range && !a.name && a.queue === undefined &&
    (a.role === 'apron' || a.role === 'coat' || a.role === 'cleric' || a.role === 'artisan'));
  for (const a of social) {
    if (a.pair || a.seed < 1.8) continue;
    const b = social.find(b => b !== a && !b.pair && Math.hypot(a.x-b.x,a.z-b.z) < 1.47);
    if (!b) continue;
    a.pair = a.seed; b.pair = -a.seed;
    a.yaw = Math.atan2(a.x-b.x,a.z-b.z) + .19;
    b.yaw = a.yaw + Math.PI - .38;
    b.attendance = a.seed;
  }
  return actors;
}

// A soft, local contact ellipse per pair of feet, including on the wall walk.
function contactShadows(count: number) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 radius;
      void main() {
        radius=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      varying vec2 radius;
      void main() {
        #include <logdepthbuf_fragment>
        gl_FragColor=vec4(.032,.021,.018,.54*(1.-smoothstep(.03,1.,dot(radius,radius))));
        #include <colorspace_fragment>
      }`,
  });
  const geo = new THREE.PlaneGeometry(.96, .75).rotateX(-Math.PI / 2).translate(0, .025, 0);
  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return mesh;
}

function visible(a: Actor, hour: number): boolean {
  if (a.name) return true;
  const day = hour >= 5 && hour < 21;
  if (a.queue !== undefined) return a.queue < (!day ? 0 : hour < 10 ? 10 : hour < 17 ? 6 : 3);
  if (a.role === 'guard' && (a.range || a.y)) return true;
  if (a.role === 'carrier') return day;
  return (a.attendance ?? a.seed) < (!day ? .72 : hour < 9 ? 2.23 : hour < 18 ? 6.3 : 3.37);
}

/** The caller disposes the group's geometry, materials and instance buffers
 * with the rest of the stage. Time is absolute and may be scrubbed backwards.
 * Positions are mutable local-space pin anchors, updated alongside the actors. */
export function buildCitizens(parent: THREE.Group, place: 'bastille' | 'cathedral') {
  const actors = casting(place === 'bastille');
  const positions: Record<string, THREE.Vector3> = {};
  for (const a of actors) if (a.name) positions[a.name] = new THREE.Vector3();
  const material = streetCloth();
  const batches = [...new Set(actors.map(a => a.role))].map(role => {
    const people = actors.filter(a => a.role === role);
    function batch(far: boolean) {
      const geo = geometry(costume(role, far));
      const attribute = () => new THREE.InstancedBufferAttribute(new Float32Array(people.length * 4), 4).setUsage(THREE.DynamicDrawUsage);
      const motion = attribute(), pose = attribute(), stance = attribute();
      geo.setAttribute('motion', motion);
      geo.setAttribute('pose', pose);
      geo.setAttribute('stance', stance);
      const mesh = new THREE.InstancedMesh(geo, material, people.length);
      // The shader needs instanceColor even if a whole batch starts offscreen.
      mesh.setColorAt(0, new THREE.Color());
      mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage);
      mesh.name = 'Paris • ' + role + (far ? ' · far' : '');
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return { mesh, motion, pose, stance };
    }
    const canSimplify = role === 'coat' || role === 'artisan' || role === 'apron';
    return { near: batch(false), far: canSimplify ? batch(true) : undefined, people };
  });
  const shadows = contactShadows(actors.length);
  shadows.name = 'Paris • contacts';
  parent.add(shadows);
  const matrix = new THREE.Matrix4(), colour = new THREE.Color(), scale = new THREE.Vector3();
  const clip = new THREE.Matrix4(), frustum = new THREE.Frustum(), sphere = new THREE.Sphere();
  const eye = new THREE.Vector3();
  function upload(batch: typeof batches[number]['near']) {
    const { mesh, motion, pose, stance } = batch;
    if (!mesh.count) return;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    motion.needsUpdate = pose.needsUpdate = stance.needsUpdate = true;
  }
  function update(seconds: number, hour: number, camera?: THREE.Camera) {
    if (camera) {
      camera.updateWorldMatrix(true, false);
      parent.updateWorldMatrix(true, false);
      parent.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(parent.matrixWorld);
      frustum.setFromProjectionMatrix(clip);
    }
    let contacts = 0;
    for (const { near, far, people } of batches) {
      near.mesh.count = 0;
      if (far) far.mesh.count = 0;
      for (const a of people) {
        if (!visible(a, hour)) continue;
        const t = seconds * (.87+.045*a.seed) + a.seed, sway = Math.sin(.67 * t);
        let z = a.z, yaw = a.yaw, cycle = 0, stride = 0, pause = 0;
        if (a.range) {
          const guard = a.role === 'guard';
          const active = guard || (hour >= 5 && hour < 20);
          if (active) {
            // Slow into each end of a walk. At the gate, take a moment to
            // look up before turning back. All positions are absolute seeks.
            const speed = guard ? .74 : .89 + .085*a.seed;
            const travel = 3*a.range/speed, hold = guard ? .93 : 2.65;
            const period = 2*travel + hold + .83;
            const clock = THREE.MathUtils.euclideanModulo(seconds + a.seed*period/6.28,period);
            const back = clock >= travel+hold;
            const time = back ? clock-travel-hold : clock;
            const progress = THREE.MathUtils.smoothstep(time,0,travel);
            const turn = THREE.MathUtils.smoothstep(time-travel,back ? 0 : hold-.83,back ? .83 : hold);
            yaw += Math.PI*(back ? 1-turn : turn);
            z += (back ? -1 : 1)*a.range*(1-2*progress);
            const skirt = a.role === 'basket' || a.role === 'apron' || a.role === 'cleric';
            const length = skirt ? SKIRT_STRIDE : guard ? .91 : STRIDE;
            const steps = Math.ceil(2*a.range/(a.size*length));
            cycle = progress*steps;
            stride = 2*a.range/(a.size*steps)*THREE.MathUtils.smoothstep(Math.min(time,travel-time),0,.62);
            if (!back) pause = THREE.MathUtils.smoothstep(time,travel-.5,travel+.2)*(1-turn);
          }
        }
        // Waiting people shift their weight instead of sliding along the queue.
        if (a.name) positions[a.name].set(a.x, a.y + a.size * (a.name === 'bread' ? 1.12 : 1.636), z);
        let batch = near;
        if (camera) {
          // Include the head, contact patch and the outermost waving cloth.
          const tall = a.role === 'staff' || a.role === 'banner';
          sphere.center.set(a.x, a.y + (tall ? 1.49 : 1) * a.size, z);
          sphere.radius = (tall ? 2.05 : 1.32) * a.size;
          if (!frustum.intersectsSphere(sphere)) continue;
          const distance = eye.distanceToSquared(sphere.center);
          if (distance > 24 * 24 && far && !a.name) batch = far;
          if (Math.hypot(eye.x - a.x, eye.z - z) < .48 && eye.y < a.y + 2 && eye.y > a.y) continue;
        }
        const { mesh, motion, pose, stance } = batch;
        const i = mesh.count++;
        const build = Math.cos(3.3*a.seed), feet = a.range ? 0 : Math.sin(a.seed);
        scale.set(1+.069*build,1,1+.049*build).multiplyScalar(a.size);
        matrix.makeRotationY(yaw).scale(scale).setPosition(a.x, a.y, z);
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, colour.setHex(a.tint));
        const cue = a.pair ? exchange(seconds,a.pair) : 0;
        const speech = a.range ? 0 : a.pair ? Math.max(0,cue) : .74*Math.max(0,Math.sin(.81*t+a.seed))**3;
        const listen = Math.max(0,-cue);
        const hand = a.role === 'artisan' && !a.name && a.seed > 1.2 ? -1.19 : 0;
        const beat = Math.sin(3.72*t), breath = Math.sin(1.71*t+.29*sway);
        const look = .109*Math.sin(.94*t+a.seed)+.056*sway;
        const gaze = a.pair ? Math.sign(a.pair)*.19 : pause*Math.atan2(a.x,z+12);
        const nod = .026*sway + (.12*listen+.049*speech)*beat + .32*pause;
        motion.setXYZW(i, cycle, stride, look+gaze, hand+.33*speech+.037*breath);
        pose.setXYZW(i, .207+(a.seed>3 ? .9*speech : 0), .22+(a.seed<=3 ? .97*speech : 0),
          nod, .024*sway+.026*feet);
        stance.setXYZW(i, build, .09*feet, -.036-.04*feet-.064*speech+.039*pause, breath);
        shadows.setMatrixAt(contacts++, matrix);
      }
      upload(near);
      if (far) upload(far);
    }
    shadows.count = contacts;
    shadows.instanceMatrix.needsUpdate = true;
  }
  update(0, 15.5);
  return { update, positions };
}

/* Paris, July 1789. The rig and metre scale belong to field3d/geometry. Clothes,
 * places in the crowd and times of the street routines are interpretations (U),
 * not portraits, a census, uniform plates or evidence of someone's presence at
 * 15:30. No later national tricolour, red liberty caps or 1793 uniforms here. */
import * as THREE from 'three';
import { B, Builder, JOINT, manHead, manLegs, P } from '../geometry';
import { alignWinding } from './procession';

type Role = 'coat' | 'artisan' | 'apron' | 'basket' | 'guard' | 'staff' | 'banner' | 'carrier' | 'press' | 'cleric' | 'governor' | 'speaker';
type Point = [number, number, number];
const linen = 0xeee1c2, felt = 0x2e2729, skin = 0xc58966, brass = 0xd2a85b, wood = 0x785035;
const madder = 0x9e3930, indigo = 0x27446c, ivory = 0xfff5d9, hair = 0x50372b;
const dyes = [0x58383c, 0x596052, 0x6d5143, 0x475673, 0xb18957, 0x966043, 0x435e5e, 0x363644, 0x776879];
const dye = -1; // the colour chosen per instance

function costume(role: Role): Builder {
  const b = new Builder();
  const market = role === 'apron' || role === 'basket', official = role === 'governor', cleric = role === 'cleric';
  const formal = official || role === 'coat' || role === 'guard', uniform = role === 'guard' || official;
  const hero = official || role === 'speaker' || role === 'coat' || role === 'press' || role === 'artisan';
  const sleeve = market ? 0x6a5148 : cleric ? 0x26232b : role === 'carrier' ? linen : dye;
  const trim = uniform ? madder : cleric ? sleeve : linen;
  const braid = official ? brass : uniform ? ivory : 0x765039;
  const body = B.torso, head = B.head;
  manHead(b, 'near');
  manLegs(b, 'near');
  for (let i = 0; i < b.part.length; i++) {
    const part = b.part[i], bone = b.bone[i];
    if (part === P.skin) b.part[i] = skin;
    if (part === P.hide) b.part[i] = hair;
    if (part === P.trousers) b.part[i] = uniform ? linen : formal ? 0x614942 : 0x594638;
    if (part === P.boots) b.part[i] = (bone === B.shinL || bone === B.shinR) && !uniform ? 0xcac2ac : felt;
  }
  for (const s of [-1, 1]) {
    b.ell([.032 * s, 1.602, -.092], [.009, .005, .006], head, felt, 4, 2);
    if (hero) b.box(.027, .004, .009, [.031 * s, 1.618, -.089], head, hair, [1, 1], 0, -s * .22, .06 * s);
    b.box(.044, .012, .033, [.095 * s, .084, -.11], s < 0 ? B.footL : B.footR, brass);
    if (!market && !cleric) {
      const k = uniform ? felt : 0x614942;
      b.lathe([[.33, .059, .061], [.367, .064, .065], [.405, .061, .066]],
        s * .095, s < 0 ? B.shinL : B.shinR, k, 7);
    }
  }
  b.box(.031, .005, .009, [0, 1.543, -.089], head, 0x88503a);
  // Hair, linen coif, tied queue, round felt hat or a cocked hat with a bound edge.
  b.ell([0, 1.619, .027], [.092, .098, .092], head, official ? 0xbab1a2 : hair, 9, 5);
  if (market) {
    b.ell([0, 1.671, .028], [.111, .086, .127], head, ivory, 9, 5);
    b.lathe([[1.628, .122, .125, .019], [1.665, .103, .113, .019]], 0, head, linen, 12);
    b.ell([0, 1.598, .102], [.077, .066, .064], head, linen, 7, 4);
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
      b.box(.329, .694, .016, [0, .655, -.201], B.tails, linen, [.67, 1], .153);
      b.lathe([[.944, .193, .155], [1.013, .175, .139]], 0, body, linen, 10, false, false);
      for (const s of [-1, 1]) b.box(.101, .303, .032, [s * .079, 1.317, -.094], body, linen, [1.06, 1], .23, s * -.3, s * -.48);
    } else {
      b.box(.119, .104, .022, [0, 1.418, -.099], body, ivory);
      b.lathe([[.995, .164, .121], [1.07, .16, .121]], 0, body, 0x44323a, 9);
    }
  } else {
    b.box(.158, .38, .023, [0, 1.198, -.12], body, uniform ? ivory : 0xbc9764, [1.03, 1]);
    b.lathe([[1.418, .112, .097], [1.499, .083, .078]], 0, body, trim, 9);
    b.box(.06, .113, .037, [0, 1.392, -.117], body, role === 'speaker' ? 0x598051 : linen, [1.6, 1], .198);
    for (let i = 0; i < 4; i++) b.ell([.013, 1.057 + i * .075, -.134], [.009, .01, .005], body, brass, 4, 2);
    if (formal) {
      for (const s of [-1, 1]) {
        b.box(.164, .556, .04, [s * .091, .701, .126], B.tails, dye, [1.13, 1], -.178, s * .28);
        b.box(.065, .34, .029, [s * .088, 1.241, -.129], body, trim, [1.23, 1], .082, -s * .253, -s * .177);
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
    const carrying = role === 'basket' || role === 'carrier', raised = s > 0 && (role === 'press' || role === 'speaker' || role === 'artisan');
    const pole = s > 0 && (role === 'guard' || role === 'staff' || role === 'banner');
    const arm = s > 0 ? B.upperArmR : B.upperArmL;
    const elbow: Point = raised ? [.249, 1.382, -.267] : [s * .231, 1.146, carrying || pole ? -.132 : -.023];
    let hand: Point = [s * .229, .869, -.097];
    if (role === 'basket') hand = [s * .205, 1.063, -.369];
    if (role === 'carrier') hand = [s * .458, 1.27, -.03];
    if (pole) hand = [.276, 1.209, -.39];
    if (raised) hand = role === 'artisan' ? [.269, 1.465, -.535] : [.283, 1.588, -.439];
    if (role === 'press' && s < 0) hand = [-.148, 1.178, -.275];
    const cuff = hand.map((v, i) => v * .72 + elbow[i] * .28) as Point;
    const wrist = hand.map((v, i) => v * .895 + elbow[i] * .105) as Point;
    b.cap([s * JOINT.shoulderR[0], JOINT.shoulderR[1], 0], elbow, .067, .052, arm, sleeve, 7, 1);
    b.cap(elbow, cuff, .049, .046, arm, sleeve, 6, 1);
    b.cap(cuff, wrist, .052, .042, arm, trim, 6, 0);
    b.ell(hand, [.041, .046, .043], arm, skin, 6, 4);
    if (carrying || pole) {
      // A rigid grip: the load and its supporting arms do not swing independently.
      for (let i = b.bone.length - 1; i >= 0 && b.bone[i] === arm; i--) b.bone[i] = body;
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
    else for (const s of [-1, 1]) {
      // A pair of cloth streamers, never a specific regiment's flag.
      const cloth = s > 0 ? madder : indigo;
      for (let i = 0; i < 12; i++) b.box(.097, .228, .012, [.329 + i * .09, 2.499 + .112 * s - .01 * i, -.39], B.root, cloth);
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
    shader.vertexShader = `
      attribute float bone;
      attribute vec4 motion;
      mat2 rotation2(float a) {
        float c=cos(a), s=sin(a);
        return mat2(c, s, -s, c);
      }
    ` + shader.vertexShader
      .replace('#include <color_vertex>', 'vColor=vec4(color.r==0.0 ? instanceColor : color,1.0);')
      .replace('#include <beginnormal_vertex>', `
        vec3 objectNormal=normal;
        vec3 point=position;
        if(bone==${B.head}.0) {
          mat2 look=rotation2(motion.z);
          point.xz=look*point.xz;
          objectNormal.xz=look*objectNormal.xz;
        } else if(bone==${B.upperArmL}.0 || bone==${B.upperArmR}.0) {
          mat2 swing=rotation2(bone==${B.upperArmL}.0 ? -motion.x : motion.x+motion.w);
          point.yz=swing*(point.yz-vec2(1.41,0.0))+vec2(1.41,0.0);
          objectNormal.yz=swing*objectNormal.yz;
        } else if((bone>=${B.thighL}.0 && bone<=${B.shinR}.0) || bone==${B.footL}.0 || bone==${B.footR}.0) {
          float s=(bone<=${B.shinL}.0 || bone==${B.footL}.0) ? 1.0 : -1.0;
          if(bone!=${B.thighL}.0 && bone!=${B.thighR}.0) {
            mat2 bend=rotation2(-max(0.0,s*motion.y));
            point.yz=bend*(point.yz-vec2(.48,0.0))+vec2(.48,0.0);
            objectNormal.yz=bend*objectNormal.yz;
          }
          mat2 stride=rotation2(s*motion.x);
          point.yz=stride*(point.yz-vec2(.9,0.0))+vec2(.9,0.0);
          objectNormal.yz=stride*objectNormal.yz;
        } else if(bone==${B.tails}.0) {
          point.z+=.17*motion.x*(1.-point.y);
        } else if(bone==${B.root}.0) {
          point.z+=.08*(point.x-.29)*sin(22.*motion.w+8.*point.x);
        }
      `)
      .replace('#include <begin_vertex>', 'vec3 transformed=point;');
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
    add('banner', -3.45, 15.8, .16);
    add('banner', 10.47, 15.64, .55);
    add('basket', -13.4, 22.5, -1.47, { name: 'bread', tint: 0x9e4b36, size: 1 });
    for (let i = 0; i < 10; i++) add(i % 3 ? 'apron' : 'coat', -12.65 + .207 * i, 23.57 + i * .812, .79 - i * .062, { queue: i });
  } else {
    add('cleric', -1.3, 5.83, -1.48);
    add('cleric', -.44, 5.62, 2.24);
    add('cleric', -7.36, 15, -.15, { range: 6 });
    add('basket', -4.66, 11.27, -2.83, { name: 'bread' });
  }
  add('press', 11.4, 24.5, 1.18, { name: 'press', tint: 0x55634e, size: 1 });
  add('carrier', -8.5, 28, 0, { name: 'carrier', range: 10, tint: 0x66483a, size: 1 });
  add('carrier', 12.91, 30, 0, { range: 9 });
  add('apron', -3.8, 32, 0, { range: 5 });
  add('coat', 1.9, 39, 0, { range: 8 });
  // Seeded, separated groups leave the bridge and camera axis, cart lane,
  // barricades, bakery queue, water-carrier route and horse team unobstructed.
  function group(x: number, z: number, width: number, depth: number, count: number, rally = false) {
    for (let i = 0, attempts = 0; i < count && attempts < 160; attempts++) {
      const px = x + width * random(), pz = z + depth * random();
      if (bastille && ((px < -3 && pz < 15.4) || Math.hypot(px + 4.4, pz - 24.7) < 1.61
          || Math.hypot(px + 2.3, pz - 12.8) < 1.68)) continue;
      if (actors.some(a => Math.hypot(a.x - px, Math.max(0, Math.abs(a.z - pz) - (a.range ?? 0))) < (a.role === 'carrier' ? 1.01 : .89))) continue;
      const choice = random();
      const role = rally && choice < .21 ? 'guard' : rally && choice < .44 ? 'staff' : choice < (rally ? .62 : .39) ? 'apron' : choice < .81 ? 'coat' : 'artisan';
      add(role, px, pz, rally ? Math.atan2(px, pz) + .98 * random() - .49 : 6.28 * random());
      i++;
    }
  }
  if (bastille) {
    group(-4.45, 13.6, 3.3, 8, 17, true);
    group(1.04, 12.34, 1.18, 8.89, 12, true);
    group(-7.46, 15.82, 3.24, 5.92, 12, true);
    group(9.65, 13.63, 3.28, 7.12, 13, true);
    group(-13.3, 14, 3.38, 5.97, 11);
    group(-7.3, 23.42, 5.56, 5.66, 12);
    group(-12.27, 31.13, 9.47, 12, 22);
    group(9.63, 27.86, 2.6, 14.15, 13);
    group(-10.6, 44.24, 18.44, 15.77, 32);
  } else {
    group(9.75, 14, 2.46, 19, 11);
    group(-5.73, 8.7, 4.22, 7, 8);
    group(-6.4, 22.34, 4.8, 18, 12);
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
  return a.seed < (!day ? .72 : hour < 9 ? 2.23 : hour < 18 ? 6.3 : 3.37);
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
    const geo = geometry(costume(role));
    const motion = new THREE.InstancedBufferAttribute(new Float32Array(people.length * 4), 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('motion', motion);
    const mesh = new THREE.InstancedMesh(geo, material, people.length);
    mesh.name = 'Paris • ' + role;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return { mesh, motion, people };
  });
  const shadows = contactShadows(actors.length);
  shadows.name = 'Paris • contacts';
  parent.add(shadows);
  const matrix = new THREE.Matrix4(), colour = new THREE.Color(), scale = new THREE.Vector3();
  const clip = new THREE.Matrix4(), frustum = new THREE.Frustum(), sphere = new THREE.Sphere();
  function update(seconds: number, hour: number, camera?: THREE.Camera) {
    if (camera) {
      camera.updateWorldMatrix(true, false);
      parent.updateWorldMatrix(true, false);
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(parent.matrixWorld);
      frustum.setFromProjectionMatrix(clip);
    }
    let contacts = 0;
    for (const { mesh, motion, people } of batches) {
      let i = 0;
      for (const a of people) {
        if (!visible(a, hour)) continue;
        const t = seconds + a.seed, sway = Math.sin(.67 * t);
        let z = a.z, yaw = a.yaw + .071 * sway, step = 0, bend = 0;
        if (a.range) {
          const guard = a.role === 'guard';
          const active = guard || (hour >= 5 && hour < 20);
          // Smooth reversals at the ends of a beat. Stagger successive watches.
          const phase = active ? seconds * (guard ? .39 : .95 / a.range) + a.seed + (guard ? Math.floor(hour / 2) * Math.PI : 0) : 0;
          const speed = active ? Math.cos(phase) : 0;
          z += a.range * Math.sin(phase);
          yaw += Math.PI * (.5 + THREE.MathUtils.clamp(speed * 2.9, -.5, .5));
          const gait = 6.12 * a.range * Math.sin(phase), stride = Math.abs(speed) * (guard ? .105 : .221);
          step = stride * Math.sin(gait);
          bend = stride * 1.48 * Math.cos(gait);
        }
        if (a.queue !== undefined) z += .093 * Math.sin(.43 * t);
        if (a.name) positions[a.name].set(a.x, a.y + a.size * (a.name === 'bread' ? 1.12 : 1.636), z);
        if (camera) {
          // Include the head, contact patch and the outermost waving cloth.
          const tall = a.role === 'staff' || a.role === 'banner';
          sphere.center.set(a.x, a.y + (tall ? 1.49 : 1) * a.size, z);
          sphere.radius = (tall ? 2.05 : 1.32) * a.size;
          if (!frustum.intersectsSphere(sphere)) continue;
        }
        matrix.makeRotationY(yaw).scale(scale.setScalar(a.size)).setPosition(a.x, a.y, z);
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, colour.setHex(a.tint));
        const gesture = a.role === 'press' || a.role === 'speaker' || a.role === 'artisan' ? .246 : .053;
        const rest = a.role === 'artisan' && !a.name && a.seed > 1.2 ? -.99 : 0;
        motion.setXYZW(i, step, bend, .264 * Math.sin(.94 * t + a.seed), rest + gesture * Math.sin(1.77 * t));
        shadows.setMatrixAt(contacts++, matrix);
        i++;
      }
      mesh.count = i;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      motion.needsUpdate = true;
    }
    shadows.count = contacts;
    shadows.instanceMatrix.needsUpdate = true;
  }
  update(0, 15.5);
  return { update, positions };
}

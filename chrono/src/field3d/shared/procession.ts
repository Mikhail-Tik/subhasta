/** Street traffic, in metres. The cart, coats, load, route and timing are scenic
 * reconstructions. The figures and joint centres belong to field3d/geometry.
 * One external clock, no assets or timers. Local north is -Z. */
import * as THREE from 'three';
import { B, Builder, HORSE, P, PLAIN, gun, horseBody, rider } from '../geometry';
import { characterFinish } from './finish';

const tau = Math.PI * 2;
const palette = [
  0x264163, 0x9c3b2a, 0x34526c, 0xe5d7b8, 0xc9af83, 0x282526, 0x99332c, 0xd3956f,
  0x4e3120, 0xb18a49, 0x2c211e, 0xb08b51, 0x976039, 0x514942, 0xf7d38a, 0x81795b,
  0x81362d, 0x965132, 0xa1804d, 0xc68b51, 0xe3c58d,
];

/** Some Builder pieces (including mirrored wheels) have reversed winding.
 * Match faces to the supplied vertex normals before the first upload. */
export function alignWinding(g: THREE.BufferGeometry): void {
  const v = g.getAttribute('position'), n = g.getAttribute('normal'), ix = g.index!;
  const a = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3();
  for (let i = 0; i < ix.count; i += 3) {
    const x = ix.getX(i), y = ix.getX(i + 1), z = ix.getX(i + 2);
    a.fromBufferAttribute(v, x);
    ab.fromBufferAttribute(v, y).sub(a);
    ac.fromBufferAttribute(v, z).sub(a);
    if (ab.cross(ac).dot(a.fromBufferAttribute(n, x)) < 0) {
      ix.setX(i + 1, z); ix.setX(i + 2, y);
    }
  }
}

function instances(parent: THREE.Group, name: string, g: THREE.BufferGeometry, count: number,
                   overrides: Record<number, number> = {}) {
  const swatch = palette.map((hex, i) => new THREE.Color(overrides[i] ?? hex));
  const part = g.getAttribute('part'), color = new Float32Array(part.count * 3);
  for (let i = 0; i < part.count; i++) swatch[part.getX(i)].toArray(color, 3 * i);
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  alignWinding(g);
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
  mesh.name = name;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // The architectural shadow map is cached between changes in sunlight.
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** A planar joint transform in the animal's sagittal plane. */
class Joint {
  c = 1; s = 0; dy = 0; dz = 0; stretch = 1;
  pose(y: number, z: number, angle: number, dy = 0, dz = 0, stretch = 1) {
    this.stretch = stretch;
    this.c = Math.cos(angle); this.s = Math.sin(angle);
    this.dy = dy + y * (1 - stretch * this.c) + z * stretch * this.s;
    this.dz = dz + z * (1 - stretch * this.c) - y * stretch * this.s;
  }
}

/** The two silhouettes share their rig but not their harness or stride. The
 * driver's hands come up to the reins. Hooves stay flat through stance. */
function mount(parent: THREE.Group, draught: boolean) {
  const b = new Builder();
  horseBody(b, 'hero', { tack: draught ? 'team' : 'cavalry' });
  // The last few vertices of each trace follow the other end of the hitch.
  const traceEnds = draught ? b.bone.flatMap((bone, i) =>
    bone === B.body && b.part[i] === P.boots && b.pos[3 * i + 2] > 1.3 ? [i] : []) : [];
  rider(b, 'hero', 'bicorne', PLAIN, { unarmed: true });
  b.ell([0, 1.697, .067], [.19, .105, .143], B.body, P.coat, 12);
  b.ell([0, 2.426, .05], [.127, .087, .125], B.head, P.headgear, 12);
  b.ell([-.09, 2.48, -.037], [.04, .043, .021], B.head, P.plume, 9);
  b.ell([-.09, 2.48, -.055], [.02, .022, .009], B.head, P.metal);
  b.lathe([[1.79, .17, .124, .05], [1.85, .17, .124, .05]], 0, B.body, P.belts, 12);
  b.box(.063, .064, .013, [0, 1.82, -.077], B.body, P.metal);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) b.ell([s * .078, 1.89 + .07 * k, -.085], [.011, .011, .01], B.body, P.metal, 6, 3);
    b.cap([s * .048, 2.36, .137], [s * .05, 2.23, .151], .047, .036, B.head, P.belts);
    b.cap([s * .2, 1.58, -.45], [s * .22, 1.87, -.25], .008, .008, B.body, P.belts, 5, 0);
    b.ell([s * .098, 1.93, -1.03], [.013, .025, .023], B.hhead, P.metal, 6, 4);
  }
  const g = b.geometry();
  const mesh = instances(parent, draught ? 'Carter' : 'Mounted escort', g, 1,
    draught ? { [P.coat]: 0x885031, [P.cuffs]: 0x70412e, [P.lapels]: 0xb59970 }
            : { [P.hide]: 0xb5a996, [P.cuffs]: 0x9a3828 });
  mesh.material.onBeforeCompile = shader => characterFinish(shader, true);
  const pos = g.getAttribute('position') as THREE.BufferAttribute, nrm = g.getAttribute('normal') as THREE.BufferAttribute;
  pos.setUsage(THREE.DynamicDrawUsage); nrm.setUsage(THREE.DynamicDrawUsage);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.3, 0), 2.4);
  const joint = Array.from({length: B.seat + 1}, () => new Joint());
  const legs = [HORSE.fore, HORSE.fore, HORSE.hind, HORSE.hind];
  const offsets = draught ? [.25, .75, 0, .5] : [0, .5, .5, 0];
  const stride = draught ? 1.12 : 1.7, stance = draught ? .61 : .44;
  const matrix = new THREE.Matrix4(), tilt = new THREE.Matrix4();
  return (at: THREE.Vector3, yaw: number, distance: number, t: number, pace: number, rear: number,
          cartYaw = 0, separation = 0) => {
    const phase = distance / stride, beat = Math.sin(2 * tau * phase);
    const bob = pace * (draught ? .012 : .027) * beat;
    const nod = .04 * Math.sin(t * 1.7) + pace * .05 * beat + rear * .23;
    joint[B.body].pose(0, 0, 0, bob);
    joint[B.neck].pose(1.38, -.62, nod, bob);
    joint[B.tail].pose(1.43, .84, -.14 - .12 * Math.sin(t * 2.1), bob);
    joint[B.hhead] = joint[B.neck];
    joint[B.torso] = joint[B.seat] = joint[B.body];
    joint[B.head].pose(2.24, .05, -.042*beat - .04*Math.sin(.98*t) - .31*rear, bob);
    joint[B.foreArmL].pose(1.88, .05, 1.54, bob);
    joint[B.foreArmR] = joint[B.foreArmL];
    joint[B.upperArmL] = joint[B.upperArmR] = joint[B.body];
    for (let i = 0; i < 4; i++) {
      const { z, top, knee, fetlock } = legs[i];
      const back = i < 2 ? 0 : HORSE.hind.hockBack;
      const s = THREE.MathUtils.euclideanModulo(phase - offsets[i], 1);
      const u = Math.max(0, (s - stance) / (1 - stance));
      const dz = (s < stance ? s - stance / 2 : stance * (.5 - u * u * (3 - 2 * u))) * stride * pace;
      const lift = Math.sin(Math.PI * u) * (draught ? .135 : .21) * pace;
      // Offset each end of a leg independently, with an extra fold at
      // the knee/hock in swing. The whole animal pivots on its hind feet.
      const fold = i < 2 ? rear : 0;
      const ky = bob + lift * .45 + fold * .27;
      const kz = dz * .48 + (i < 2 ? -.85 : .75) * lift - fold * .47;
      const fy = lift + fold * .53, fz = dz - fold * .30;
      joint[B.legFL + 2 * i].pose(top, z, -Math.atan2(kz + back, top + bob - knee - ky)
        + Math.atan2(back, top - knee), bob, 0, Math.hypot(top + bob - knee - ky, kz + back) / Math.hypot(top - knee, back));
      joint[B.legFLlow + 2 * i].pose(knee, z + back,
        Math.atan2(kz - fz + back * .7, knee + ky - fetlock - fy) - Math.atan2(back * .7, knee - fetlock), ky, kz,
        Math.hypot(knee + ky - fetlock - fy, kz - fz + back * .7) / Math.hypot(knee - fetlock, back * .7));
      joint[B.hoofFL + i].pose(fetlock, z, -1.7 * lift - fold * .95, fy, fz);
    }
    // Deform a single close-up pose for each tack type. The same buffers
    // go to both colour and shadow passes and are reused across frames.
    for (let i = 0, k = 0; i < b.bone.length; i++, k += 3) {
      const j = joint[b.bone[i]], y = b.pos[k + 1], z = b.pos[k + 2];
      const ny = b.nrm[k + 1], nz = b.nrm[k + 2];
      pos.setXYZ(i, b.pos[k], j.stretch * (j.c * y - j.s * z) + j.dy, j.stretch * (j.s * y + j.c * z) + j.dz);
      nrm.setXYZ(i, b.nrm[k], j.c * ny - j.s * nz, j.s * ny + j.c * nz);
    }
    if (draught) {
      const a = cartYaw - yaw, sin = Math.sin(a), cos = Math.cos(a);
      for (const i of traceEnds) {
        const x = b.pos[i * 3] + Math.sign(b.pos[i * 3]) * .04;
        const z = separation - 1.29 + b.pos[i * 3 + 2] - 1.4;
        pos.setXYZ(i, x * cos + z * sin, b.pos[i * 3 + 1] - .1, z * cos - x * sin);
      }
    }
    pos.needsUpdate = nrm.needsUpdate = true;
    const angle = .5 * rear;
    tilt.makeRotationX(angle).setPosition(0, .6 * Math.sin(angle), .6 * (1 - Math.cos(angle)));
    matrix.makeRotationY(yaw).setPosition(at).multiply(tilt);
    mesh.setMatrixAt(0, matrix);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  };
}

const radius = .69;
function tumbrel(parent: THREE.Group, count: number) {
  const b = new Builder(), wheel = new Builder();
  b.box(1.66, .1, .12, [0, radius, 0], B.root, P.steel);
  b.box(1.12, .08, 1.9, [0, .8, 0], B.root, P.wood);
  for (const s of [-1, 1]) {
    b.box(.075, .09, 2.34, [s * .34, .85, -.34], B.root, P.wood, [1, 1], .05);
    for (let i = 0; i < 4; i++) {
      const y = .91 + i * .14;
      b.box(.05, .116, 1.96, [s * .56, y, 0], B.root, i % 2 ? P.wood : P.pack);
      b.box(1.10, .116, .045, [0, y, s * .92], B.root, i % 2 ? P.pack : P.wood);
    }
    for (const z of [-.86, 0, .86]) {
      b.box(.07, .69, .062, [s * .60, 1.09, z], B.root, P.wood);
      for (const y of [.91, 1.33]) b.ell([s * .64, y, z], [.012, .021, .021], B.root, P.steel, 5, 3);
    }
    // Coarse sacks with tied tops and one hamper of round loaves.
    for (const z of [-.62, .05, .60]) {
      const x = s * .25;
      if (z < 0 && s < 0) {
        b.cyl(.25, .21, .59, [x, 1.14, z], B.root, P.pack, 12);
        for (let i = 0; i < 4; i++) {
          b.cyl(.25 + i * .006, .25 + i * .006, .022, [x, 1.21 + i * .074, z], B.root, P.wood, 12);
          b.ell([x + .12 * Math.cos(i * 1.57), 1.45, z + .12 * Math.sin(i * 1.57)], [.108,.09,.106], B.root, P.metal);
        }
      } else {
        const y = 1.17 + .05 * s + .08 * z;
        b.ell([x, y, z], [.25, .41, .29], B.root, P.trousers, 9, 7);
        b.cyl(.09, .045, .11, [x, y + .43, z], B.root, P.trousers, 7);
        b.cyl(.077, .076, .028, [x, y + .38, z], B.root, P.belts, 7);
      }
    }
  }
  // A wooden felloe beneath the iron tyre and a projecting hub.
  wheel.wheel(radius, .085, [0, 0, 0], B.root, P.steel, 32, false);
  wheel.wheel(.12, .22, [0, 0, 0], B.root, P.wood, 12);
  wheel.wheel(.067, .25, [0, 0, 0], B.root, P.steel, 10);
  for (let i = 0; i < 24; i++) {
    const a = i * tau / 24;
    wheel.box(.08, .064, .176, [0, .652 * Math.cos(a), .652 * Math.sin(a)], B.root, P.wood, [1,1], a);
    if (i < 6) wheel.box(.047, 1.29, .046, [0, 0, 0], B.root, P.wood, [1, 1], 2 * a);
  }
  const carts = instances(parent, 'Flour carts', b.geometry(), count);
  const rims = instances(parent, 'Rolling wheels', wheel.geometry(), count * 2);
  const axes = new THREE.Matrix4(), spin = new THREE.Matrix4();
  return (index: number, at: THREE.Vector3, yaw: number, distance: number) => {
    axes.makeRotationY(yaw).setPosition(at);
    carts.setMatrixAt(index, axes);
    for (let i = 0; i < 2; i++) {
      spin.makeRotationX(-distance / radius).setPosition(i === 0 ? -.74 : .74, radius, 0);
      rims.setMatrixAt(2 * index + i, spin.premultiply(axes));
    }
    carts.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
    carts.computeBoundingSphere(); rims.computeBoundingSphere();
  };
}

/** A background period silhouette from the existing field, without the
 * battle simulation, effects proxy or crew. Drifting haze is illustrative. */
function streetBackdrop(parent: THREE.Group, pin: THREE.Vector3) {
  const g = gun('light'), part = g.getAttribute('part'), v = g.getAttribute('position');
  g.setIndex(Array.from(g.index!.array).filter(i => part.getX(i) !== P.flash && v.getZ(i) < 4));
  const props = instances(parent, 'Bronze silhouettes', g, 2, { [P.wood]: 0x746d46, [P.metal]: 0x987341 });
  const haze = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { light: { value: 1 } },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 xy;
      void main(){
        xy = position.xy * 2.;
        vec4 p = modelViewMatrix * instanceMatrix[3];
        p.xy += position.xy * instanceMatrix[0].x;
        gl_Position = projectionMatrix * p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      varying vec2 xy;
      uniform float light;
      void main(){
        #include <logdepthbuf_fragment>
        float a = max(0., 1. - dot(xy, xy));
        gl_FragColor = vec4(vec3(.79,.76,.70) * light, .12 * a * a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }), 16);
  haze.name = 'Drifting street haze';
  haze.frustumCulled = false;
  parent.add(haze);
  const m = new THREE.Matrix4();
  pin.set(-5.48, 1.45, 10.65);
  return (seconds: number, hour: number) => {
    const active = hour >= 13 && hour < 17.5;
    haze.visible = active;
    haze.material.uniforms.light.value = .76 + .16 * Math.cos((hour - 13) * .55);
    for (let i = 0; i < 2; i++) {
      const x = pin.x - i * 1.86, z = pin.z + .48 * i;
      const t = THREE.MathUtils.euclideanModulo(seconds + i * 4.5, 9);
      const sway = active ? .09 * Math.sin(t * 8) * Math.exp(-3 * t) : 0;
      props.setMatrixAt(i, m.makeRotationY(-.24 + i * .14).setPosition(x, 0, z + sway));
      if (!active) continue;
      for (let k = 0; k < 8; k++) {
        const u = Math.min(t / 8, 1), w = Math.sin(Math.PI * u) * (3.2 + .22 * k);
        haze.setMatrixAt(i * 8 + k, m.makeScale(w,w,w).setPosition(
          x + .35 + 2.7 * u + 1.1 * Math.sin(k * 3.8) * u,
          1.15 + (2.1 + .32 * k) * u, z - 1.7 + Math.cos(k * 1.9) * (.4 + u)));
      }
    }
    props.instanceMatrix.needsUpdate = haze.instanceMatrix.needsUpdate = true;
    props.computeBoundingSphere();
  };
}

// The turn clears the bridge approach at one end and the market at the
// other. Arc-length sampling keeps the stride and wheel spin in metres.
const route = new THREE.CatmullRomCurve3([
  [3.91,33.55],[3.99,29.3],[4.34,24.2],[4.14,19.6],[3.91,14],
  [4.48,12.63],[5.85,12.06],[7.22,12.63],
  [7.79,14],[7.72,18.4],[7.28,23.55],[7.45,28.85],[7.79,33.55],
  [7.22,34.92],[5.85,35.49],[4.48,34.92],
].map(([x,z]) => new THREE.Vector3(x,0,z)), true, 'centripetal');
const half = route.getLength() / 2;
function street(d: number, out: THREE.Vector3) {
  return route.getPointAt(THREE.MathUtils.euclideanModulo(d, half*2) / (half*2), out);
}

export function buildProcession(parent: THREE.Group, place: 'bastille' | 'cathedral') {
  const full = place === 'bastille';
  const positions: Record<string, THREE.Vector3> = {
    horse: new THREE.Vector3(), cart: new THREE.Vector3(), artillery: new THREE.Vector3(),
  };
  const cart = tumbrel(parent, full ? 2 : 1), carter = mount(parent, true);
  const escort = full ? mount(parent, false) : undefined;
  const props = full ? streetBackdrop(parent, positions.artillery) : undefined;
  const contacts = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec2 st;
        void main() {
          st=uv-.5;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: /* glsl */ `
        #include <logdepthbuf_pars_fragment>
        varying vec2 st;
        void main() {
          #include <logdepthbuf_fragment>
          gl_FragColor=vec4(.032,.021,.018,.52*(1.-smoothstep(.14,.5,length(st))));
          #include <colorspace_fragment>
        }`,
    }), full ? 5 : 2);
  contacts.frustumCulled = false;
  contacts.name = 'Traffic · contact shadows';
  parent.add(contacts);
  const base = new THREE.Matrix4(), scale = new THREE.Vector3();
  function shadow(i: number, pos: THREE.Vector3, angle: number, w: number, d: number) {
    contacts.setMatrixAt(i, base.makeRotationY(angle).scale(scale.set(w, 1, d)).setPosition(pos.x, .027, pos.z));
  }
  if (full) {
    shadow(3, new THREE.Vector3(-8.82, 0, 14.1), -1.36, 2.1, 3.4);
    shadow(4, positions.artillery, 0, 6, 3);
  }
  const lead = new THREE.Vector3(), axle = new THREE.Vector3(), second = new THREE.Vector3();
  const front = new THREE.Vector3(), rear = new THREE.Vector3();
  // Use the chord between hoof pairs for a stable heading through a bend.
  function facingAt(d: number, out: THREE.Vector3) {
    street(d, out);
    street(d+.56, front);
    street(d-.56, rear);
    return Math.atan2(rear.x-front.x, rear.z-front.z);
  }
  if (full) cart(1, new THREE.Vector3(-8.82, 0, 14.1), -1.36, 0);
  let lastTime = NaN, lastHour = NaN;
  function update(seconds: number, hour: number) {
    if (lastTime === seconds && lastHour === hour) return;
    lastTime = seconds; lastHour = hour;
    const travel = seconds * (full ? 1.24 : .98);
    const d = travel + half + 10.6;
    const yaw = facingAt(d, lead);
    street(d - 2.56, axle);
    const heading = Math.atan2(axle.x - lead.x, axle.z - lead.z);
    cart(0, axle, heading, travel);
    shadow(0, lead, yaw, 1.35, 2.95);
    shadow(1, axle, heading, 2.38, 3.25);
    contacts.instanceMatrix.needsUpdate = true;
    carter(lead, yaw, travel, seconds, 1, 0, heading, axle.distanceTo(lead));
    positions.horse.copy(lead); positions.horse.y = 2;
    positions.cart.copy(axle); positions.cart.y = 1.55;
    if (escort) {
      // A faster diagonal trot, a brief halt and a startled rise. Matching
      // average speeds keeps the two processions apart at each turn.
      const u = THREE.MathUtils.euclideanModulo(travel, half) / half;
      const p = Math.min(1, u * 1.38);
      const offset = (p * p * (3 - 2 * p) - u) * half;
      const stride = travel + offset;
      const rise = hour >= 13 && hour < 17.5 ? Math.sin(Math.PI * Math.max(0, (u - .78) / .22)) ** 4 : 0;
      const facing = facingAt(stride + 13.8, second);
      shadow(2, second, facing, 1.4, 3);
      escort(second, facing, stride, seconds, Math.min(1, 7 * p * (1 - p)), rise);
    }
    props?.(seconds, hour);
  }
  update(0, 15.5);
  return { update, positions };
}

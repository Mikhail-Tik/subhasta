import { crumbs, spar } from './nightArtMetal';
import { graphite as finishSample } from './playGraphite';
import { playWater } from './playWater';
import * as T from 'three';
import risingUrl from './rise.webp?url&no-inline';
import sleeperPic from './sleeper.webp?url&no-inline';
import { FIRST, LATER } from './elements';
import { LIT, clear, cloud, flame, portion, type Finish } from './finish';
import type { Portion } from './load';
import { awake } from './awake';
import { COMES, DOUBT, FALL, GRAMS, NIGHT, SAY, burst, lampAt, ease, smooth } from './hours';
import { nap, type Mark } from './nap';
import { lay } from './order';
import { strokes } from './signs';

/* dream.ts — the cloth of the desk under the feet of one a card tall. The unit is ten centimetres. The lightest stand nearest; kin stand in
   a row, the weights go away from the viewer, towards the lamp and towards the one who sleeps. Where each stands is told by order.ts. */
export interface ActionView { order?:readonly number[]; phase?:string; index:number; age:number; clock:number; chalk:number; link:number; bare?:boolean; across?:number; reach?:number; cross?:number; row?:number; testing?:boolean }
const STEP = { x: 1.24, z: 1.10 };
const LAMP = new T.Vector3(4.7, 2.45, -9.0);
const POND = new T.Vector3(.02, 0, .10), WET = .36;
const rnd = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** where a row and a column cross. Two of a kind stand level, side by side; the farther rows a little wider, for the eye */
const cross = (column: number, row: number): T.Vector3 => new T.Vector3((column - .5) * STEP.x + (column ? .06 : -.06) * (1 + row * .85), 0, -row * STEP.z);
const ALL = lay([...FIRST, ...LATER]).places, spot = (sign: string): { column: number; row: number } => ALL.find((q) => q.sign === sign)!;
export const placeOf = (sign: string): T.Vector3 => { const p = spot(sign), i = FIRST.findIndex((q) => q.sign === sign); return cross(p.column, p.row).add(new T.Vector3((rnd(i) - .5) * .08, 0, (rnd(i + 40) - .5) * .08)); };

const pick = (p: { column: number; row: number }): { column: number; row: number } => ({ column: p.column, row: p.row });
const lathe = (p: [number, number][], seg = 48): T.LatheGeometry => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), seg);
/** a turned outline with its corners eased */
const eased = (p: [number, number][]): [number, number][] => { let q = p; for (let k = 0; k < 2; k++) { const n: [number, number][] = [q[0]!]; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1]!, q[i]!]; n.push([a[0] * .78 + b[0] * .22, a[1] * .78 + b[1] * .22], [a[0] * .22 + b[0] * .78, a[1] * .22 + b[1] * .78]); } n.push(q[q.length - 1]!); q = n; } return q; };

/** how hard it strikes, against the densest */
export const dense = (sign: string): number => Math.sqrt((GRAMS[sign] ?? 0) / 32.4);
export async function dream(renderer: T.WebGLRenderer, all: Portion[], plain: boolean) {
  const scene = new T.Scene();
  scene.background = new T.Color(.0065, .0060, .0075); scene.fog = new T.FogExp2(new T.Color(.0080, .0070, .0078), .044);
  /* what bright things mirror: a warm lamp ahead, a tall blue window behind the eye, a dark room between */
  let environment:T.WebGLRenderTarget|undefined;
  if(renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')){
    const r = new T.Scene(), box = (x: number, y: number, z: number, w: number, h: number, c: [number, number, number]): void => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); r.add(m); };
    r.background = new T.Color(.020, .017, .020);
    box(5.0, 2.9, -9.5, 3.0, 1.6, [26, 14, 5.2]); box(5.0, 1.0, -9.5, .9, 1.2, [9, 4.2, 1.4]); box(0, 7, -11, 30, 8, [.34, .19, .095]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) box(-4.2 + i * 3.1, 3.2 + j * 3.3, 11, 2.7, 2.9, [.66, .84, 1.16]);
    box(0, -2, 0, 40, 40, [.016, .030, .020]);
    const g = new T.PMREMGenerator(renderer);
    try{
      environment = g.fromScene(r, 0, .1, 100, {size:64});
      scene.environment = environment.texture;
    }finally{
      g.dispose();
      for(const m of r.children as T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]){
        m.geometry.dispose();m.material.dispose();
      }
    }
  }
  const lamp = new T.SpotLight(new T.Color(1, .60, .275), 820, 0, 1.0, .6, 2);
  lamp.position.copy(LAMP); lamp.target.position.set(-.3, 0, -1.6); lamp.castShadow = true; lamp.shadow.mapSize.set(plain ? 1024 : 2048, plain ? 1024 : 2048); lamp.shadow.camera.near = 4; lamp.shadow.camera.far = 22; lamp.shadow.bias = -.00008; lamp.shadow.normalBias = .010; lamp.shadow.radius = 5;
  LIT.lamp.value.copy(LAMP); LIT.glow.value.setRGB(1, .60, .275).multiplyScalar(820 / Math.PI);
  if(!environment)scene.add(new T.HemisphereLight(0xd3e0fa,0x918366,.75));
  const window_ = new T.DirectionalLight(new T.Color(.40, .60, 1), .30); window_.position.set(-2.2, 6, 9);
  const own = new T.PointLight(new T.Color(1, 1, 1), 0, 0, 2);                 // what burns lights its neighbours
  /* under its shade a lamp lights its own foot and the cloth about it */
  const foot = new T.PointLight(new T.Color(1, .60, .275), 150, 12, 2); foot.position.set(LAMP.x - .1, 2.5, LAMP.z - .1);
  const flash = new T.PointLight(new T.Color(.92, .96, 1), 0, 9, 2), guest = new T.PointLight(new T.Color(1, .5, .2), 0, 5, 2);
  scene.add(lamp, lamp.target, window_, own, foot, flash, guest);

  const cloth = nap(plain); scene.add(cloth.group);
  cloth.uniforms.lamp.value = LAMP; cloth.uniforms.glow.value.copy(LIT.glow.value); cloth.uniforms.pond.value.set(POND.x, POND.z, WET, 0);
  /* a sign in front of each, larger the farther it stands; strokes of chalk join two of a kind, as many as the atoms of hydrogen or chlorine that one atom of theirs takes */
  // The rolled end of the magnesium strip extends past the other solids.
  const marks: Mark[] = FIRST.map((e, i) => { const p = placeOf(e.sign), r = spot(e.sign).row; return { text: `${e.sign} = ${String(e.weight).replace('.', ',')}`, x: p.x + (e.sign==='S'?-.066:p.x > 0 ? .06 : -.06), z: -r * STEP.z + (e.sign === 'Mg' ? .535 : .37), high: .150 * (1 + .15 * r), turn: (rnd(i + 9) - .5) * .10 }; });
  for (let r = 0; r < 7; r++) marks.push({ line: [cross(0, r).x + .36 + .05 * r, cross(1, r).x - .40 - .05 * r], text: '', x: 0, z: -r * STEP.z + (r === 1 ? .45 : .37), high: .150 * (1 + .15 * r), turn: 0, times: FIRST.find((e) => spot(e.sign).row === r)!.atomicity });
  cloth.signs(marks);
  const desk = await awake(scene, cross, [...FIRST.map((e) => ({ sign: e.sign, ...pick(spot(e.sign)) })), ...['Zn', 'Se', 'Br'].map((g) => ({ sign: g, ...pick(spot(g)) }))]);

  /* the portions, one body each */
  const things: Record<string, { at: T.Vector3; body: T.Group; skin: Finish[]; r: number; deep: number; slab?: { m: T.Object3D; low: number; far: number }; with?: T.Object3D }> = {};
  FIRST.forEach((e,i)=>{
    const body=new T.Group(),at=placeOf(e.sign);
    body.position.copy(at);body.rotation.y=rnd(i+70)*6.28;
    scene.add(body);
    things[e.sign]={at,body,skin:[],r:.15,deep:.25+.75*dense(e.sign)};
  });
  function addPortions(batch:Portion[]){
    for(const e of FIRST){
      const g=things[e.sign],{body,skin}=g;
      for (const p of batch.filter((q) => q.item === e.sign)) {
        // The boron surface is an open mound. Volume to the base plane before
        // scaling, from the oriented triangles of things.bin, is 14.8760293 cm³.
        if(p.item==='B'){
          const scale=Math.cbrt(12/14.8760293);
          p.geometry.scale(scale,scale,scale);
        }
        finishSample(p);
        if(p.item==='F')spar(p);
        const m = portion(p.kind === 'wax' ? (e.sign === 'P' ? .22 : .7) : p.kind === 'crystal' ? 1.35 : 0, p.kind === 'crystal' ? .15 : e.sign === 'Li' || e.sign === 'Na' ? .55 : 1, e.sign === 'Li' || e.sign === 'Na'), x = new T.Mesh(p.geometry, m);
        x.castShadow = true; x.receiveShadow = e.sign !== 'Li' && e.sign !== 'Na'; skin.push(m);      // soft lumps of few corners would lie in their own shade
        p.geometry.computeBoundingBox(); const b = p.geometry.boundingBox!;
        if (p.kind === 'slab') { const h = new T.Group(); x.position.set(0, -b.min.y, -b.max.z); h.position.set(0, b.min.y, b.max.z); h.add(x); body.add(h); g.slab = { m: h, low: b.min.y, far: b.max.z }; continue; }
        body.add(x); g.r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
      }
    }
  }
  addPortions(all);
  things.Li!.body.rotation.y = .20; things.Na!.body.rotation.y = -.16; things.Al!.body.rotation.y = .5; things.Mg!.body.rotation.y = -.5; things.F!.body.rotation.y = .9; things.C!.body.rotation.y = .4;

  /* glass: three gases in bottles, the jar of the phosphorus, a pane by the spar */
  const glassy = clear({ tint: 0xbfd2c4, thin: .06, edge: .80 });
  const bottle = lathe(eased([[0, .012], [.15, .012], [.172, .03], [.172, .30], [.15, .365], [.075, .405], [.066, .43], [.066, .475], [.088, .49], [.088, .505], [.066, .508], [.056, .49], [.056, .43], [.066, .40], [.142, .355], [.162, .30], [.162, .04], [0, .034]]));
  /* a gas does not fall: from the first its glass stands where it will come. Each holds twelve cubic centimetres, as every lump does */
  const K = .80, vessel = (sign: string): void => { const b = new T.Mesh(bottle, glassy); b.scale.setScalar(K); b.renderOrder = 5; b.castShadow = true; b.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaHash: true, opacity: .25, transparent: true }); things[sign]!.body.add(b); things[sign]!.r = .16; things[sign]!.deep = .5; };
  vessel('N'); vessel('O'); vessel('Cl');
  /* phosphorus is kept under water: the jar waits for it too */
  const still = new T.Group(); still.position.copy(things.P!.at); still.scale.set(1.12, 1.02, 1.12); scene.add(still);
  const jar = new T.Mesh(lathe(eased([[0, .01], [.150, .01], [.165, .025], [.165, .40], [.172, .418], [.160, .425], [.152, .40], [.152, .035], [0, .028]])), clear({ tint: 0xc4d6c8, thin: .06, edge: .85 })); jar.renderOrder = 6; still.add(jar);
  const deep = new T.Mesh(new T.CylinderGeometry(.151, .151, 1, 48, 1, true).translate(0, .5, 0), clear({ tint: 0x9fc0b4, thin: .07, edge: .30 })), level = new T.Mesh(new T.CircleGeometry(.152, 48).rotateX(-Math.PI / 2), clear({ tint: 0xaecfc4, thin: .06, edge: .32, rough: .02 })); deep.position.y = .03; level.renderOrder = deep.renderOrder = 4; still.add(deep, level);
  /* chlorine fills its glass from the bottom, and a wet red rag that hangs there goes pale */
  const fill = new T.Mesh(new T.CylinderGeometry(.158, .158, 1, 48).translate(0, .5, 0), clear({ tint: 0x8fc416, thin: .50, edge: .62, rough: 1 })); fill.scale.set(K, .01, K); fill.position.set(things.Cl!.at.x, .034, things.Cl!.at.z); fill.renderOrder = 4; scene.add(fill);
  const rag = (() => { const g = new T.PlaneGeometry(.13, .30, 14, 30), a = g.attributes.position as T.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setXYZ(i, x * (1 - .25 * Math.sin((y + .15) * 9)) + .012 * Math.sin(y * 22), y, .026 * Math.sin(x * 46 + y * 9) + .03 * Math.sin(y * 13)); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xb01820, emissive: 0x4a0507, roughness: .55, side: T.DoubleSide })); m.position.set(things.Cl!.at.x + .01, .205, things.Cl!.at.z); m.rotation.y = .5; m.scale.setScalar(.92); m.castShadow = true; scene.add(m); return m; })();
  /* a watch glass by the spar: what comes off it dims the glass, and that is all that was ever seen of fluorine then */
  const paneGlass = clear({ tint: 0xc4d6cc, thin: .05, edge: .72, frost: true }), pane = new T.Mesh(lathe([[0, .0], [.05, .003], [.10, .014], [.15, .034], [.153, .039], [.146, .037], [.10, .019], [.05, .008], [0, .005]], 56), paneGlass); pane.position.set(.27, .125, .13); pane.rotation.set(1.02, 0, -.30, 'YXZ'); pane.renderOrder = 6; things.F!.body.rotation.y = 0; { const g = new T.Group(); g.position.copy(things.F!.at); g.add(pane); scene.add(g); things.F!.with = g; }
  const { pond, drops, bubbles } = playWater(scene,POND,WET);
  /* crumbs that go to work: of lithium and of sodium on the water, charcoal, a pinch of beryllium, the ribbon, sulphur */
  const metal = (rough: number, c: number): T.MeshStandardMaterial => new T.MeshStandardMaterial({ color: c, metalness: 1, roughness: rough });
  const { chip, ball, melt } = crumbs();
  chip.castShadow = ball.castShadow = true;
  scene.add(chip, ball);
  const emberPart = all.find((p) => p.item === 'ember'), emberSkin = portion(0), ember = new T.Mesh(emberPart?.geometry??new T.BufferGeometry(), emberSkin); ember.position.set(things.C!.at.x + .22, .004, things.C!.at.z + .10); ember.castShadow = true; scene.add(ember);
  const bark = new T.MeshStandardMaterial({ color: 0x9a6f43, roughness: .85 }), burnt = new T.MeshStandardMaterial({ color: 0x14100d, roughness: .95 });
  const splint = (x: number, z: number, turn: number): T.Group => { const g = new T.Group(), a = new T.Mesh(new T.BoxGeometry(.016, .62, .026), bark), b = new T.Mesh(new T.BoxGeometry(.015, .09, .024), burnt); a.position.y = .31; b.position.y = .655; a.castShadow = b.castShadow = true; g.add(a, b); g.position.set(x, 0, z); g.rotation.set(0, turn, -.55); scene.add(g); return g; };
  const splints = { Al: splint(things.Al!.at.x - .33, things.Al!.at.z + .10, 0), N: splint(things.N!.at.x - .33 * K, things.N!.at.z + .05, 0), O: splint(things.O!.at.x - .33 * K, things.O!.at.z + .05, 0) };
  const tip = (s: string): T.Vector3 => new T.Vector3(things[s]!.at.x - .33 * K + Math.sin(.55) * .69 * K, Math.cos(.55) * .69 * K, things[s]!.at.z + .05);
  splints.N.scale.setScalar(K); splints.O.scale.setScalar(K); splints.Al.scale.setScalar(K); splints.Al.rotation.z = -1.22;
  const fires = { Al: flame([.13, .28], 'wood', 9), N: flame([.13, .28], 'wood', 6), Be: flame([.20, .26], 'magnesium', 2), Mg: flame([.24, .34], 'magnesium', 12), O: flame([.15, .34], 'wood', 3), Na: flame([.11, .20], 'sodium', 8), S: flame([.17, .27], 'sulphur', 5) };
  fires.O.mesh.position.copy(tip('O')).y -= .03; fires.N.mesh.position.copy(tip('N')).y -= .03; fires.S.mesh.position.set(things.S!.at.x - .30, .03, things.S!.at.z + .10); for (const f of Object.values(fires)) scene.add(f.mesh);
  /* what beryllium and magnesium leave alike: a white earth */
  const earths = (['Be', 'Mg'] as const).map((g, n) => { const q = new T.CircleGeometry(.115, 60, 0), R2 = new T.PlaneGeometry(.30, .30, 32, 32).rotateX(-Math.PI / 2), a = R2.attributes.position as T.BufferAttribute; q.dispose(); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z) / (.115 * (1 + .16 * Math.sin(Math.atan2(z, x) * 3 + n * 2) + .08 * Math.sin(Math.atan2(z, x) * 7))); if(r>1){
      // The edge is folded under the grains. A lifted pile has no square base.
      const fold=Math.max(.01,1-(r-1)*1.8)/r;
      a.setXYZ(i,x*fold,-.012,z*fold);
      continue;
    }
    a.setY(i, Math.max(-.03, .060 * Math.pow(Math.max(0, 1 - r), .85) + .010 * (rnd(i + n) - .5) * Math.max(0, 1 - r * .8))); } R2.computeVertexNormals();
    const m = new T.Mesh(R2, new T.MeshStandardMaterial({ color: 0xe9e8e2, roughness: 1 })); m.position.set(things[g]!.at.x + (n ? -.34 : .30), .012, things[g]!.at.z + .12); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  fires.Be.mesh.position.copy(earths[0]!.position); fires.Mg.mesh.position.copy(earths[1]!.position);
  // A separate magnesium ribbon, like the separate pinch beside beryllium.
  // Only this specimen burns. A short arc curls as its white oxide settles.
  const ribbon=(()=>{
    const geometry=new T.PlaneGeometry(.048,.28,1,24),p=geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),t=(p.getY(j)+.14)/.28;
      p.setXYZ(j,x,.016+.248*t,.035*Math.sin(4*t));
    }
    geometry.computeVertexNormals();
    const material=metal(.33,0xe6e9ea);material.side=T.DoubleSide;
    const m=new T.Mesh(geometry,material);
    m.position.copy(earths[1].position);
    m.rotation.set(.09,-.14,-.42);
    m.castShadow=true;scene.add(m);return m;
  })();
  const crumb = new T.Mesh(new T.IcosahedronGeometry(.036, 1), new T.MeshStandardMaterial({ color: 0xd8b41e, roughness: .4 })); crumb.position.set(things.S!.at.x - .30, .022, things.S!.at.z + .10); scene.add(crumb);
  /* it melts, clear and amber, under its own small fire; and splinters fly where the crystal struck */
  const amber = new T.Mesh(new T.SphereGeometry(.1, 40, 20).scale(1, .16, .86), clear({ tint: 0xe08a14, thin: .55, edge: .8, rough: .03 })); amber.position.set(things.S!.at.x - .30, .012, things.S!.at.z + .10); amber.renderOrder = 4; scene.add(amber);
  // The nine sulphur fragments share one geometry and one shadow submission.
  const splinters = new T.InstancedMesh(
    new T.OctahedronGeometry(1, 0).scale(1, .7, 1.4),
    new T.MeshStandardMaterial({ color: 0xdcb822, roughness: .32 }), 9);
  splinters.castShadow = true;
  // Every flight is within .48 of the crystal horizontally and .28 vertically.
  splinters.boundingSphere = new T.Sphere(things.S!.at.clone(), .68);
  splinters.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(splinters);
  const fragment = new T.Object3D();
  let previousFlight = -1;
  function scatter(age: number, moving=false) {
    splinters.visible = age > 0;
    const flight = Math.min(age, .42);
    if (!splinters.visible || !moving && flight === previousFlight) return;
    previousFlight = flight;
    const origin = things.S!.at;
    splinters.boundingSphere!.center.copy(origin);
    for (let i = 0; i < splinters.count; ++i) {
      const k = Math.min(1, flight / (.30 + .12 * rnd(i)));
      const r = i * 2.4 + rnd(i), d = .22 + .26 * rnd(i + 30);
      fragment.position.set(origin.x + Math.cos(r) * d * k,
        .012 + (.10 + .16 * rnd(i + 5)) * 4 * k * (1 - k), origin.z + Math.sin(r) * d * k);
      fragment.rotation.set(k * 9 * rnd(i + 1), k * 7, i);
      fragment.scale.setScalar(.014 + .018 * rnd(i + 60));
      fragment.updateMatrix();
      splinters.setMatrixAt(i, fragment.matrix);
    }
    splinters.instanceMatrix.needsUpdate = true;
  }

  const mist = cloud(46, 0xe9e4da, { size: .16, dense: .34 }), smoke = cloud(18, 0xcfc9c0, { size: .17, dense: .55 }), green = cloud(70, 0xa6c62a, { size: .40, dense: .62, shine: 0 });
  /* flakes and dust that a blow throws up */
  const puff = cloud(80, 0xd8d6d0, { size: .20, dense: .17 }), thread = cloud(90, 0x9ccc20, { size: .30, dense: .34 }), brown = cloud(26, 0x7a5236, { size: .22, dense: .5 });
  scene.add(mist.mesh, smoke.mesh, green.mesh, puff.mesh, brown.mesh, thread.mesh);

  /* snow: it comes from the window over the dreamer's head, and the lamp lights each flake from behind */
  const N = 2600, sg = new T.BufferGeometry(), sp = new Float32Array(N * 3), sk = new Float32Array(N); for (let i = 0; i < N; i++) { sp[i * 3] = (rnd(i) - .5) * 13; sp[i * 3 + 1] = rnd(i + .3) * 7; sp[i * 3 + 2] = -9.5 + rnd(i + .6) * 11.5; sk[i] = rnd(i + .8); }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('k', new T.BufferAttribute(sk, 1));
  const tall = { value: 1080 }, snow = new T.Points(sg, new T.ShaderMaterial({ uniforms: { ...LIT, tall }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float k; uniform float time, tall; varying float vK; varying vec3 vW; void main() { vec3 p = position; p.y = mod(p.y - time * (.16 + .16 * k), 7.); p.x += .28 * sin(time * (.4 + .5 * k) + k * 40.); p.z += .20 * cos(time * (.3 + .4 * k) + k * 70.); vK = k; vW = p; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp((.012 + .026 * k * k) * tall / -v.z * 1.4, 1.2, 60.); }`,
    fragmentShader: `uniform vec3 lamp, glow; varying float vK; varying vec3 vW; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float s = smoothstep(1., .25, r + .16 * sin(a * 6. + vK * 30.)); vec3 L = lamp - vW, V = normalize(vW - cameraPosition); float d2 = dot(L, L); float near = smoothstep(.35, 1.3, distance(vW, cameraPosition));
      gl_FragColor = vec4((vec3(.012, .018, .030) + glow / d2 * (.010 + .13 * pow(max(0., dot(normalize(L), V)), 6.))) * s * near, 1.); }` })); snow.frustumCulled = false; snow.renderOrder = 9; scene.add(snow);

  let wick!: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
  /* the lamp, a tower: porcelain, brass, a chimney, a white shade with the light in it */
  {
    const g = new T.Group(), brass = metal(.32, 0xc99a4e), china = new T.MeshStandardMaterial({ color: 0x2c4a5e, roughness: .22 });
    const add = (p: [number, number][], m: T.Material): T.Mesh => { const x = new T.Mesh(lathe(eased(p), 72), m); g.add(x); return x; };
    add([[0, 0], [.82, 0], [.86, .10], [.70, .20], [.34, .30], [.24, .46]], brass); add([[.24, .44], [.60, .70], [.72, 1.05], [.60, 1.45], [.30, 1.66]], china); add([[.30, 1.64], [.40, 1.70], [.38, 1.90], [.22, 1.96], [.20, 2.12]], brass);
    const shade = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }); shade.onBeforeCompile = (s) => { s.uniforms.dusk = cloth.uniforms.dusk; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float dusk;').replace('#include <opaque_fragment>', 'float h = (vH - 2.55) / 1.45; gl_FragColor = vec4(mix(vec3(5.6, 2.9, 1.05), vec3(1.9, .74, .20), smoothstep(.0, 1., h)) * (.82 + .3 * exp(-pow((h - .28) * 3.2, 2.))) * (.03 + .97 * dusk), 1.);'); };
    add([[1.36, 2.55], [1.30, 2.78], [1.02, 3.42], [.56, 3.90], [.44, 4.0]], shade); add([[.20, 2.1], [.26, 2.4], [.20, 3.1], [.17, 4.7]], clear({ tint: 0xffe0b0, thin: .10, edge: .5 }));
    wick = new T.Mesh(new T.SphereGeometry(.17, 20, 16).scale(.8, 1.7, .8), new T.MeshBasicMaterial({ color: new T.Color(26, 14, 5) })); wick.position.y = 2.55; g.add(wick);
    g.scale.setScalar(.80); g.position.set(LAMP.x + .25, 0, LAMP.z - .85); scene.add(g);
  }
  const writingKit=new T.Group();scene.add(writingKit);
  /* what lies about his desk: ink, a steel pen, letters, books — ours, they are far and soft */
  {
    /* the backs of letters with columns of differences of weights (that he reckoned so on a letter of that day: Scerri; whose numbers stand where is ours) */
    const sums = (n: number): T.CanvasTexture => { const c = document.createElement('canvas'); c.width = 512; c.height = 720; const g = c.getContext('2d')!; g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 512, 720);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(110,84,48,${(.05 * rnd(i + n)).toFixed(3)})`; g.fillRect(rnd(i + n * 3) * 512, rnd(i + n * 5) * 720, 2 + 40 * rnd(i + 9), 1 + 2 * rnd(i + 4)); }
      g.strokeStyle = 'rgba(44,32,30,.86)'; g.lineCap = 'round'; const rows = ['23', '7', '16', '39', '24', '15', '85,4', '65,2', '20,2', '133', '112', '21'];
      rows.forEach((w, i) => { const { lines } = strokes(w, i + n * 31), x = 60 + (i % 3) * 150 + rnd(i + n) * 20, y = 130 + Math.floor(i / 3) * 140 + rnd(i) * 26; for (const l of lines) { g.lineWidth = 3 + 2 * rnd(i + l.length); g.beginPath(); l.forEach((p, k) => (k ? g.lineTo(x + p[0] * 62, y + p[1] * 62) : g.moveTo(x + p[0] * 62, y + p[1] * 62))); g.stroke(); } if (i % 3 === 2) { g.lineWidth = 2; g.beginPath(); g.moveTo(40, y + 34); g.lineTo(300 + rnd(i) * 120, y + 28); g.stroke(); } });
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const paper = (x: number, z: number, w: number, d: number, turn: number, y: number, n: number): void => { const q = new T.PlaneGeometry(w, d, 22, 22).rotateX(-Math.PI / 2), a = q.attributes.position as T.BufferAttribute; for (let i = 0; i < a.count; i++) a.setY(i, .035 * Math.pow(Math.abs(a.getX(i) / w * 2), 3) * (.65 + .35 * a.getZ(i) / d * 2) + .010 * Math.sin(a.getX(i) * 3 + n) + .008 * Math.sin(a.getZ(i) * 4 + n * 2)); q.computeVertexNormals(); const m = new T.Mesh(q, new T.MeshStandardMaterial({ map: sums(n), color: 0x827863, roughness: .9, side: T.DoubleSide })); m.position.set(x, y + .05, z); m.rotation.y = turn; m.castShadow = m.receiveShadow = true; scene.add(m); };
    paper(-3.5, -4.9, 1.7, 2.4, .4, .01, 1); paper(-2.95, -5.9, 1.7, 2.4, -.25, .03, 2); paper(3.7, -4.6, .75, 1.1, .5, .012, 3); paper(3.35, -3.5, .75, 1.1, -.2, .012, 4); paper(4.0, -2.6, .75, 1.1, .15, .012, 5);
    const ink = new T.Mesh(lathe(eased([[0, 0], [.46, 0], [.50, .08], [.50, .46], [.36, .58], [.20, .62], [.20, .78], [.26, .80], [.15, .81], [.14, .5], [0, .5]])), new T.MeshStandardMaterial({ color: 0x10151c, roughness: .12 })); ink.position.set(-2.75, -.03, -3.4); ink.castShadow = true; writingKit.add(ink);
    const pen = new T.Mesh(new T.CylinderGeometry(.045, .032, 1.9, 20).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5a2f1b, roughness: .4 })); pen.position.set(-3.30, .05, -1.67); pen.rotation.y = .5; pen.castShadow = true; writingKit.add(pen);
    /* three books, worn: boards, a round back, the leaves between them */
    let y = 0; for (const [i, [w, h, c, t]] of ([[4.6, .62, 0x3a1c12, .10], [4.3, .46, 0x17231f, -.13], [3.9, .66, 0x40301c, .07]] as const).entries()) {
      const b = new T.Group(), board = new T.MeshStandardMaterial({ color: c, roughness: .62 }), leaves = new T.MeshStandardMaterial({ color: 0x8f7f5f, roughness: .95 });
      const put = (g: T.BufferGeometry, m: T.Material, px: number, py: number): void => { const q = new T.Mesh(g, m); q.position.set(px, py, 0); q.castShadow = q.receiveShadow = true; b.add(q); };
      put(new T.BoxGeometry(w * .55, .05, 1.95), board, 0, .025); put(new T.BoxGeometry(w * .55, .05, 1.95), board, 0, h - .025); put(new T.BoxGeometry(w * .52, h - .1, 1.80), leaves, -.03, h / 2); put(new T.CylinderGeometry(h / 2, h / 2, 1.95, 28, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).scale(.45, 1, 1), board, w * .275, h / 2);
      b.position.set(-6.9 + i * .1, y, -8.6); b.rotation.y = t + .5; scene.add(b); y += h; }
  }
  cloth.dent(15, { x: -2.75, z: -3.4, r: .52, deep: 1 }); cloth.dent(16, { x: LAMP.x + .25, z: LAMP.z - .85, r: .72, deep: 1 });
  /* he sleeps: himself, seen by himself; his breath is the wind here */
  const pic = await new T.TextureLoader().loadAsync(sleeperPic); pic.colorSpace = T.SRGBColorSpace;
  // The return to the lamp uses 30 new poses of the same skeleton and cloth.
  // Decode it in parallel. The room can draw without waiting for this texture.
  const poses=await new T.TextureLoader().loadAsync(risingUrl);
  const shift={value:new T.Vector2()}, mixPose={value:0};
  poses.colorSpace=T.SRGBColorSpace;poses.repeat.set(.2,1/6);
  const breathing = { value: 0 }, he = new T.Mesh(new T.PlaneGeometry(12.4, 6.2, 40, 24).translate(0, 3.1, 0), new T.MeshBasicMaterial({ map: pic, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  he.material.onBeforeCompile = (s) => {
    // Sample adjacent cells of the same atlas. Avoid interpolating through
    // the neighbouring row when the last column rolls back to the first.
    s.uniforms.poseShift=shift;
    s.uniforms.poseWeight=mixPose;
    s.fragmentShader='uniform vec2 poseShift; uniform float poseWeight;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec4 face=texture2D(map,vMapUv);
      if(poseWeight>0.)face=mix(face,texture2D(map,vMapUv+poseShift),poseWeight);
      diffuseColor*=face;`);
    s.uniforms.breathing = breathing; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float breathing;').replace('#include <begin_vertex>', 'vec3 transformed = position; { vec2 b = (position.xy - vec2(.35, 3.75)) / vec2(2.5, 1.35); float k = exp(-dot(b, b)); transformed.y += .085 * breathing * k; transformed.x += .030 * breathing * k * b.x; transformed.y += .018 * breathing * exp(-dot((position.xy - vec2(-.1, 2.6)) / 1.2, (position.xy - vec2(-.1, 2.6)) / 1.2)); }'); };
  he.material.color.setRGB(.74, .74, .78); he.position.set(-2.6, -.62, -12.9); he.renderOrder = -1; scene.add(he);

  const v = new T.Vector3(), over = new T.Vector3(), home = things.Na!.at.clone(), next = cross(0, 7), over_ = new T.Color();
  /** where sodium is before it touches: on along the line, a halt, and back over all of them to the first */
  const sodium = (t: number, out: T.Vector3): T.Vector3 => {
    const k = ease(DOUBT.turns, COMES.Na! - .34, t), fell = Math.min(1, (t - DOUBT.from) / (DOUBT.halts - DOUBT.from)), y0 = 4.6 - 3.3 * (1 - (1 - fell) ** 2) + .05 * Math.sin((t - DOUBT.halts) * 5) * Math.exp(-(t - DOUBT.halts) * 1.2) * (t > DOUBT.halts ? 1 : 0);
    out.set(next.x + (home.x - next.x) * k + .55 * Math.sin(k * Math.PI), y0 + 1.15 * Math.sin(k * Math.PI) - .10 * k, next.z + (home.z - next.z) * k);
    const d = Math.max(0, (t - (COMES.Na! - .34)) / .34); if (d > 0) out.set(home.x, 1.2 * (1 - d * d), home.z); return out;
  };
  return {
    scene, cloth, things, tall, desk, writingKit, chip, ball, pond, fires, splints, own, guest, ember, rag, ribbon, raw:{still,deep,level,fill,rag,earths,amber,crumb,splinters,green,thread},
    rise(f:number,woken=1){
      he.visible=true;
      // The lower margin of the atlas sits below the cloth, not the wrists.
      he.position.y=-.62+.515*woken;
      const frame=T.MathUtils.clamp(f*29,0,29);
      const k=Math.floor(frame), next=Math.min(k+1,29);
      mixPose.value=frame-k;
      poses.offset.set(k%5/5,(5-Math.floor(k/5))/6);
      shift.value.set((next%5-k%5)/5,(Math.floor(k/5)-Math.floor(next/5))/6);
      he.material.map=f>0?poses:pic;
      he.material.color.setRGB(.74+.5*f,.74+.42*f,.78+.3*f);
    },
    complete(batch:Portion[]){
      addPortions(batch);
      const coal=batch.find(p=>p.item==='ember');
      if(coal){ember.geometry.dispose();ember.geometry=coal.geometry}
    },
    /** The dream goes as he wakes: each substance shrinks into the cloth and
     * its chalk with it. `k` is what is left of them, 1 to 0. */
    fade(k:number){
      for(const e of FIRST){
        const {body,with:beside}=things[e.sign];
        body.scale.multiplyScalar(Math.max(.0001,k));
        beside?.scale.setScalar(Math.max(.0001,k));
      }
      for(const o of [still,fill,rag,...earths,amber,crumb,splinters,ember,pond])o.scale.multiplyScalar(Math.max(.0001,k));
      cloth.uniforms.lettering.value*=k;
      if(k===1)return;
      const wrote=cloth.uniforms.wrote.value;
      for(let i=0;i<wrote.length;i++)wrote[i]=Math.min(wrote[i],1.3*k-.22);
      FIRST.forEach((e,i)=>{const g=things[e.sign];cloth.dent(i,{x:g.at.x,z:g.at.z,r:g.r*1.02,deep:g.deep*k})});
    },
    /** the night at a moment, `t` seconds from its first look; answers how the ground shakes the one who stands on it */
    step(t: number, shot?:ActionView): number {
      writingKit.position.set(0,0,0);
      const rank = (i:number) => shot?.order?.indexOf(i) ?? i;
      const age = (i: number): number => shot ? i === shot.index ? shot.age : rank(i) < rank(shot.index) ? 15 + (rank(shot.index) - rank(i)) * 6 : -30 : t - COMES[FIRST[i]!.sign]!;
      const A = (g: string): number => age(FIRST.findIndex(e => e.sign === g));
      LIT.time.value = shot?.clock ?? t; const asleep = t > NIGHT.shut + .28; desk.step(t); lamp.shadow.normalBias = asleep ? .010 : .045; lamp.shadow.bias = asleep ? -.00008 : -.0004;
      const br = Math.sin(LIT.time.value * 1.35); breathing.value = 0; cloth.uniforms.breath.value = asleep ? .35 + .5 * Math.max(0, br) : 0;
      cloth.uniforms.grow.value = asleep ? .22 + .78 * ease(NIGHT.opens - .2, NIGHT.stands - .4, t) : .10;
      mixPose.value=0;
      he.position.y=-.62;
      he.material.map=pic; he.material.color.setRGB(.74,.74,.78);
      he.visible = snow.visible = pond.visible = asleep && !shot?.bare;
      // Once the last crumb is gone the cloth takes up the water. Leave the
      // Li–Na stroke fully visible as the viewer brings the two together.
      const wetRadius = shot ? 1 - .49 * ease(6.1, 8.67, A('Na')) : 1;
      pond.scale.set(wetRadius, wetRadius, wetRadius);
      cloth.uniforms.pond.value.z = asleep ? WET * wetRadius : .0005;
      /* the lamp sinks for those who are seen only in the dark */
      let on = asleep ? lampAt(t) : 1;
      if(shot){
        // The shuffled trials have no shared film time. The wheel travels
        // with the fingers even on a click. Sulphur dims only after ignition.
        const hand=T.MathUtils.clamp(shot.reach??0,0,1);
        const lift=shot.across??0;
        const turn=shot.phase==='try'?hand:shot.phase==='show'?
          T.MathUtils.lerp(hand,1,ease(0,.55,shot.age-1.9)):0;
        const blue=shot.phase==='show'?ease(.25,1.33,shot.age-.42):0;
        on=1-(1-lift)*(shot.index===11?.90*turn:shot.index===12?.64*blue:0);
      }
       cloth.uniforms.dusk.value = on; lamp.intensity = 820 * on; foot.intensity = 150 * on; LIT.glow.value.setRGB(1, .60, .275).multiplyScalar(820 / Math.PI * on); cloth.uniforms.glow.value.copy(LIT.glow.value); scene.environmentIntensity = .22 + .78 * on; window_.intensity = .30 * (.55 + .45 * on); wick.material.color.setRGB(26, 14, 5).multiplyScalar(.04 + .96 * on); he.material.color.setRGB(.74, .74, .78).multiplyScalar(.20 + .80 * on);
      still.visible = asleep && (!shot || A('P') > -20); fill.visible = rag.visible = asleep && (!shot || A('Cl') > -20);
      const dropHeight=shot?1.56:3.9;
      let jolt = 0, near = 99, by = 'Li'; const w = cloth.uniforms.wrote.value;
      FIRST.forEach((e, i) => {
        const g = things[e.sign]!, a = age(i), gas = e.volume === null && e.sign !== 'F', from = !shot && e.sign === 'Na' ? DOUBT.from - COMES.Na! : -FALL;
        g.body.visible = gas ? asleep && (!shot || a > -20) : a > from; if (g.with) g.with.visible = shot?a>-.5:a>.15;
        if (!shot && e.sign === 'Na' && a < 0) { sodium(t, g.body.position); g.body.rotation.set(.35 * Math.sin(t * 1.9) * Math.min(1, -a), -.16 + a * 1.1 * smooth(0, 1, -a), .25 * Math.sin(t * 1.3) * Math.min(1, -a)); }
        else { const f = gas ? 0 : Math.min(1,Math.max(0, -a / FALL)); g.body.position.set(g.at.x, -.012 + dropHeight * (1 - (1 - f) ** 2), g.at.z);
          /* the dense ones spring back from the wool, and rock before they lie */
          if(shot && e.sign!=="Li")g.body.rotation.x=g.body.rotation.z=0;
          const up = ({ Al: .17, Si: .10, S: .07, F: .06, Mg: .06 } as Record<string, number>)[e.sign] ?? 0; if (up && a > 0) { const T1 = .30, T2 = .17, u = a < T1 ? a / T1 : a < T1 + T2 ? (a - T1) / T2 : 0; g.body.position.y += (a < T1 ? up : up * .22) * 4 * u * (1 - u); g.body.rotation.z = up * 1.5 * Math.sin(a * 13) * Math.exp(-a * 4.2); g.body.rotation.x = up * Math.sin(a * 10 + 1) * Math.exp(-a * 4.2); }
          if (e.sign === 'P') { g.body.position.y = .05 + dropHeight * (1 - (1 - f) ** 2) + (a > 0 ? .035 * Math.exp(-a * 2.4) * Math.sin(a * 9) : 0); g.body.rotation.z = .05 * Math.sin(a * 7) * Math.exp(-Math.max(0, a) * 2); } if (e.sign === 'Na') g.body.rotation.set(0, -.16, 0); if(shot && e.sign==='Li')g.body.rotation.set(0,.20,0); }
        const hit = gas || e.sign === 'P' ? (asleep ? 1 : 0) : a < 0 ? 0 : Math.min(1, a / .07) * (1 + .30 * burst(.05, .04, .16, a)); const open_ = g.slab ? smooth(.4, .75, a) : 0; cloth.dent(i, { x: g.at.x, z: g.at.z + .13 * open_, r: g.r * 1.02 + .12 * open_, deep: shot&&a===-30?0:Math.min(1,g.deep*hit)*(shot&&i===shot.index&&i>=7?
          1-ease(0,.062,shot.across??0):1) });
        if (a >= 0) { if (!gas && a < near) { near = a; by = e.sign; } jolt += (gas ? 0 : e.sign === 'P' ? .25 : dense(e.sign)) * Math.exp(-a / .16) * Math.sin(a * 29) * .007; }
        const say = SAY[e.sign]!; w[i] = a < say ? -1 : 1.05 * smooth(0, 1, (a - say) / .75);
        if (spot(e.sign).column) w[14 + spot(e.sign).row] = a < say + .55 ? -1 : 1.05 * smooth(0, 1, (a - say - .55) / (e.sign === 'Na' ? .7 : .4));
        if (shot && i === shot.index) {
          w[i] = i>7 && shot.phase!=='pair' && shot.phase!=='leave' ? -1 : shot.chalk;
          if (spot(e.sign).column) w[14 + spot(e.sign).row] = shot.link;
        }
        if (g.slab) { const k = Math.min(1, Math.max(0, (a - .34) / .44)); g.slab.m.rotation.x = 1.43 * k * k * (1 - .10 * Math.sin(k * Math.PI)) + (k >= 1 ? -.07 * Math.abs(Math.sin((a - .78) * 13)) * Math.exp(-(a - .78) * 6) : 0); g.slab.m.position.set(0, g.slab.low + .030 * k, g.slab.far + .02 * k); for (const s of g.skin) s.own.dull.value = (e.sign === 'Li' ? .66 : .62) * smooth(1.2, e.sign === 'Li' ? 8.5 : 6, a); }
      });
      if(near>=90)cloth.uniforms.shock.value.set(0,0,99,0);
      if (near < 90) cloth.uniforms.shock.value.set(things[by]!.at.x, things[by]!.at.z, near, things[by]!.deep);
      /* a crumb leaps from each fresh cut into the water. Lithium keeps by its bank and hisses; sodium runs, a ball, and its wake with it */
      const li=A('Li'),na=A('Na');
      const leap=(age:number,from:T.Vector3,to:T.Vector3,out:T.Vector3,side:number):void=>{
        if(!shot){
          const k=Math.min(1, Math.max(0,(age-1.05)/.42));
          out.lerpVectors(from,to,k);
          out.y+=.42*4*k*(1-k);
          return;
        }
        const hand=shot.testing?shot.reach??0:0;
        const k=ease(.91,1.47,age);
        // The piece follows the pointer all the way to the meniscus.
        // A quick tap traverses the same path from the resting cut.
        const q=.89*hand+(1-.89*hand)*k;
        out.lerpVectors(from,to,Math.max(0,q));
        out.x+=Math.min(0,q)*side*.32;
        out.z+=.19*(shot.cross??0)*(1-k);
        out.y+=.172*4*Math.max(0,q)*(1-q);
      };
      const onWater=(a:number)=>shot?a<6&&a>.68:a>1.05;
      chip.visible=onWater(li);
      v.set(POND.x-.17+.012*Math.sin(t*2.1),.022+.007*(1-smooth(2,5.95,li)),POND.z+.06+.010*Math.cos(t*1.7));
      leap(li,over.set(things.Li.at.x+.221,.047,things.Li.at.z+.255),v,chip.position,1);
      chip.rotation.set(.28,(shot?.clock??t)*.28,-.16);
      chip.scale.setScalar(Math.max(.0001,ease(.68,.91,li)*(1-smooth(2,5.95,li))));
      const run = (s: number, out: T.Vector3): T.Vector3 => { const a = s * 2.6 + .9 * Math.sin(s * 1.9), q = .20 + .035 * Math.sin(s * 3.3); return out.set(POND.x + .055 + Math.cos(a) * q * .82, .022+.010*(1-smooth(1.5,5.95,na)), POND.z + Math.sin(a) * q * .8); };
      ball.visible=onWater(na);
      run(t,v);
      leap(na,over.set(things.Na.at.x-.221,.047,things.Na.at.z+.255),v,ball.position,-1);
      ball.scale.setScalar(Math.max(.0001,1-smooth(1.5,5.95,na)));
      // The sodium too is an angular chip until the reaction melts it.
      if(shot&&ball.visible&&na<1.5){
        chip.position.copy(ball.position);chip.scale.setScalar(ease(.68,.91,na));
        chip.visible=true;ball.visible=false;
      }
      ball.rotation.copy(chip.rotation);
      melt(smooth(1.5,2.12,na));
      const wetA = smooth(1.42, 1.7, li) * Number(chip.visible&&li<6)*(1-smooth(5,6,li)), wetB = smooth(1.5, 1.7, na) * Number(ball.visible)*(1-smooth(5,6,na));
      drops.value[0]!.set(chip.position.x, chip.position.z, (.10 + .30 * burst(1.45, .03, .5, li)) * wetA, 22); drops.value[1]!.set(ball.position.x, ball.position.z, (.20 + .30 * burst(1.45, .03, .5, na)) * wetB, 34);
      for (let i = 0; i < mist.count; i++) { const own_ = i % 5 < 2, u = (t * (.55 + .3 * rnd(i)) + rnd(i + 3)) % 1; if (own_) v.copy(chip.position); else run(t - u * .55, v);
        mist.set(i, v.x + (rnd(i + 7) - .5) * .05 * (1 + u * 3), .041 + u * (.16 + .12 * rnd(i + 5)), v.z + (rnd(i + 8) - .5) * .05 * (1 + u * 3), .22 + u * .9, (1 - u) * smooth(0, .12, u) * (own_ ? .7 * wetA : wetB), rnd(i + 11)); }
      mist.done();
      bubbles(shot?.clock ?? t,chip.position,wetA,ball.position,wetB);
      fires.Na.mesh.visible = false;

      /* two white lights, four seconds of thought apart, and after both the same white earth */
      const be = ease(.21,.55,A('Be'))*(1-ease(.55,1.10,A('Be'))), mg = ease(.15, .50, A('Mg')) * (1 - smooth(1.25, 1.55, A('Mg'))) * (.96 + .04 * Math.sin(t * 14) * Math.sin(t * 19)); fires.Be.u.power.value = be; fires.Mg.u.power.value = mg; fires.Be.mesh.visible = be > .01; fires.Mg.mesh.visible = mg > .01;
      earths[0]!.visible = A('Be') > -.05; earths[0]!.scale.setScalar(.35 + .65 * smooth(.4, .8, A('Be'))); (earths[0]!.material as T.MeshStandardMaterial).color.setHex(0x77766f).lerp(over_.setHex(0xe9e8e2), smooth(.42, .7, A('Be'))); earths[1]!.visible = A('Mg') > .5; earths[1]!.scale.setScalar(.2 + .8 * smooth(.5, 1.5, A('Mg')));
      ribbon.visible=!!shot && A('Mg')>-.04&&A('Mg')<1.57;
      ribbon.scale.y=1-.995*smooth(.34,1.55,A('Mg'));
      ribbon.material.emissive.setRGB(mg*2,mg*2,mg*2);
      const lit = be > mg ? earths[0]! : earths[1]!; flash.position.copy(lit.position).setY(.34); flash.intensity = 14 * Math.max(be*be, mg*mg);
      emberSkin.own.hot.value = .73 * smooth(.2, 1, A('C')); ember.visible = A('C') > 0;
      { const red = shot ? 0 : ease(.75, 1.35, A('Si')) * (1 - ease(1.7, 3.6, A('Si'))); things.Si!.skin.forEach((s) => { s.own.hot.value = .60 * red; }); if (A('Si') > 0) emberSkin.own.hot.value = .60 + .32 * red; ember.scale.setScalar(1 - .45 * smooth(0, 3.2, A(shot?'C':'Si'))); guest.intensity = 0; if (red > .01) { guest.position.copy(things.Si!.at).setY(.36); guest.color.setRGB(1, .22, .05); guest.intensity = 1.1 * red; } }
      /* the water sinks, and where the air touches it, it shines: greenish, cold, uneven */
      const pAge=A('P');
      const pa=shot?.index===11&&shot.phase==='show'?T.MathUtils.lerp(.08,pAge,ease(0,.87,pAge-1.9)):pAge;
      const wl = (shot?.115:.37) + (pa > 0 ? .012 * Math.sin(pa * 15) * Math.exp(-pa * 2) : 0) - (shot?.015:.27) * ease(1.05, 2.5, pa), ph = smooth(1.2, 2.2, pa) * (1 - .55 * smooth(3.4, 5, pa)); level.position.y = wl; deep.scale.y = Math.max(.01, wl - .03);
      things.P!.skin.forEach((s) => { s.own.over.value = wl * 1.02; s.own.self.value.setRGB(.13 * ph, .50 * ph, .21 * ph).multiplyScalar(.85 + .15 * Math.sin(t * 3.1) * Math.sin(t * 1.7)); });
      if (ph > .01 && pa > 0 && pa < 4) { guest.position.copy(things.P!.at).setY(.40); guest.color.setRGB(.35, 1, .5); guest.intensity = .42 * ph * (1-ease(3,4,pa)); }
      paneGlass.frost.value = .52 * smooth(.6, 2.6, A('F'));
      /* one flame is put into two bottles: in the first it dies, in the second a mere spark of it leaps up */
      for (const g of ['N', 'O'] as const) { splints[g].visible = A(g) > -.10; splints[g].position.y = .75 * (1 - ease(-.10, .62, A(g))); }
      fires.N.mesh.position.y = tip('N').y - .03 + splints.N.position.y; fires.N.u.power.value = 1 - smooth(.52, .72, A('N')); fires.N.mesh.visible = A('N') > -.10 && A('N') < .75; fires.N.mesh.scale.setScalar(1 - .6 * smooth(.45, .72, A('N')));
      const flare = smooth(.58, .72, A('O')) * (1 + .8 * burst(.62, .08, .30, A('O'))); fires.O.mesh.position.y = tip('O').y - .03 + splints.O.position.y; fires.O.u.power.value = flare; fires.O.mesh.visible = flare > .01; fires.O.mesh.scale.setScalar(.7 + .3 * flare);
      const n = tip('N'), sm = smooth(.6, .9, A('N')) * (1 - (shot?ease(2.3,4.6,A('N')):.8*smooth(4,12,A('N')))); for (let i = 0; i < smoke.count; i++) { const u = (t * .28 + i / smoke.count) % 1; smoke.set(i, n.x + .07 * Math.sin(u * 7 + t * .7) * u, n.y + u * .75, n.z + .05 * Math.cos(u * 6) * u, .12 + u * .8, (1 - u) * smooth(0, .1, u) * .8 * sm, rnd(i)); } smoke.done();
      const o = tip('O'); own.position.set(o.x, o.y + .16, o.z); own.color.setRGB(1, .52, .18); own.intensity = (1.5 + .25 * Math.sin(t * 17) * Math.sin(t * 7.3)) * flare;
      const sa = A('S'), su = smooth(.75, 1.2, sa) * (1 - (shot?ease(2.43,3.06,sa):.35 * smooth(4, 6, sa))); fires.S.u.power.value = su; fires.S.mesh.visible = su > .01; crumb.visible = sa > .06; { const k = Math.min(1, Math.max(0, sa / .40)); crumb.position.set(things.S!.at.x - .30 * k, .022 + .22 * 4 * k * (1 - k), things.S!.at.z + .10 * k); crumb.scale.setScalar(1 - .5 * smooth(1, 4, sa)); }
      amber.visible = sa > 1; { const k = .12 + .72 * smooth(1, 3.4, sa); amber.scale.set(k, k, k); } if (sa > .7 && (shot ? shot.index===12&&shot.phase==='show' : A('Cl') < .5)) { guest.position.copy(fires.S.mesh.position).setY(.22); guest.color.setRGB(.16, .30, 1); guest.intensity = 1.5 * su * (.96 + .04 * Math.sin(t * 13)) * (1-ease(2.58,3.01,sa)); }
      scatter(sa,!!shot);
      /* fire goes round the ingot and leaves it as it was */
      const al = A('Al'), nearIt = ease(.55, 1.15, al) * (1 - ease(1.95, 2.6, al)); splints.Al.visible = !shot && al > .5 && al < 2.65; splints.Al.position.set(things.Al!.at.x - 1.15 + .37 * nearIt, .03 + 1.6 * (1 - nearIt), things.Al!.at.z + .13);
      fires.Al.mesh.visible = splints.Al.visible; fires.Al.mesh.position.set(splints.Al.position.x + Math.sin(1.22) * .69 * K, splints.Al.position.y + Math.cos(1.22) * .69 * K - .03, splints.Al.position.z); fires.Al.u.lean.value = .10 * nearIt; fires.Al.u.power.value = 1; if (splints.Al.visible) { guest.position.copy(fires.Al.mesh.position).y += .14; guest.color.setRGB(1, .52, .18); guest.intensity = 1.1 * (.9 + .1 * Math.sin(t * 17)); }
      /* chlorine is the heavier: it sinks as a slow thread into the glass, fills it from below, runs over the rim and lies down on the grass */
      const c = things.Cl!.at, ca = A('Cl'), up = smooth(.5, 2.3, ca), spill = smooth(2.0, 3.6, ca); fill.visible = asleep && ca > .4; fill.scale.y = .02 + .22 * up;
      (rag.material as T.MeshStandardMaterial).color.setHex(0xb01820).lerp(over_.setHex(0xe6d3bd), .93 * smooth(1.5, 4.0, ca)); (rag.material as T.MeshStandardMaterial).emissive.setHex(0x4a0507).lerp(over_.setHex(0x3a332a), smooth(1.5, 4.0, ca));
      for (let i = 0; i < green.count; i++) { const u = (t * .16 + rnd(i)) % 1, r = rnd(i + 20) * 6.28;
        { const out = .10 + u * .75; green.set(i, c.x + Math.cos(r) * out, Math.max(.05, .40 * Math.exp(-u * 7) + .05), c.z + Math.sin(r) * out * .75 + .04, .55 + .8 * u, (1 - u) * smooth(0, .08, u) * .85 * spill, rnd(i + 30)); } } green.done();
      for (let i = 0; i < thread.count; i++) { const u = (t * .30 + i / thread.count) % 1, y = 2.1 - 1.84 * u, sway = (1 - u) * (1 - u), head = smooth(-1.5 + u * 1.9, -1.2 + u * 1.9, ca); thread.set(i, c.x + .26 * sway * Math.sin(t * .8 + u * 3) + .022 * Math.sin(u * 40 + i), y, c.z + .12 * sway * Math.cos(t * .6 + u * 4), .34 + .24 * (1 - u), (.9 + .9 * u) * smooth(0, .18, u) * head * (1 - smooth(3.2 + u * .6, 3.9 + u * .6, ca)), rnd(i + 30)); } thread.done();
      /* what a blow throws up: snow lying on the wool, and boron's own dust */
      const g = things[by]!, hard = near < 1.6 && by !== 'P' ? g.deep : 0; for (let i = 0; i < puff.count; i++) { const r = i / puff.count * 6.283 + rnd(i) * .3, out = g.r * .8 + (1 - Math.exp(-near * (2.2 + 2 * rnd(i + 2)))) * (.20 + .42 * rnd(i + 5)) * hard; puff.set(i, g.at.x + Math.cos(r) * out, .03 + .30 * rnd(i + 7) * hard * (1 - Math.exp(-near * 5)) - .10 * near * near, g.at.z + Math.sin(r) * out, .35 + near * .7, hard * .8 * Math.exp(-near * 2.6) * smooth(0, .06, near), rnd(i + 3)); } puff.done();
      const b = things.B!, ba = A('B'); for (let i = 0; i < brown.count; i++) { const r = rnd(i) * 6.283, k = Math.max(0, ba), out = (1 - Math.exp(-k * 2.4)) * (.12 + .30 * rnd(i + 5)); brown.set(i, b.at.x + Math.cos(r) * out, .06 + .22 * rnd(i + 7) * (1 - Math.exp(-k * 3)), b.at.z + Math.sin(r) * out, .5 + k * .5, ba < 0 ? 0 : .9 * Math.exp(-k * 1.3) * smooth(0, .08, k), rnd(i + 3)); } brown.done();
      if (shot) {
        // Wake to an empty desk behind the real, moveable cards.
        if (shot.bare) { cloth.uniforms.grow.value = .12; cloth.uniforms.pond.value.z = .0005; }
        mist.mesh.visible = chip.visible || ball.visible;
        puff.mesh.visible = near < 1.6;
        brown.mesh.visible = ba >= 0 && ba < 1.8;
        // In the trial the glass is already filled. A falling stream would cross the fingers.
        green.mesh.visible = thread.mesh.visible = false;
        smoke.mesh.visible = A('N') > .50 && A('N') < 6;
      }
      return jolt;
    },
    dispose(): void { splinters.dispose(); desk.dispose(); cloth.dispose(); environment?.dispose(); lamp.shadow.dispose(); pic.dispose(); poses.dispose(); scene.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose();m.customDepthMaterial?.dispose(); for (const x of [m.material ?? []].flat()) (x as T.Material).dispose(); }); },
  };
}

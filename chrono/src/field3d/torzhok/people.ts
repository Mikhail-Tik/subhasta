import { lamplight, tailor } from './cloth';
import * as T from 'three';
import { person } from '../courier/portrait';
import type { Wardrobe } from '../courier/skins';
import { dice } from '../courier/air';
import { Batch, type Point } from './work';

export type Walker = ReturnType<typeof person>;
const tau = Math.PI * 2;

// A shirt gathered under the cord, or the two fronts of a long coat.
// The lifted knee pushes out the cloth on the side of the leading leg.
function skirt(rig: Walker, coat: boolean) {
  const cloth = new Batch(), rows = 22, count = 88;
  const g = new T.PlaneGeometry(1, 1, count, rows), p = g.attributes.position;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    for (let i = 0; i <= count; i++) {
      const a = tau * i / count + (coat ? .19 * t * (1 - 2*i/count) : 0);
      const fold = .011*Math.cos(16*a+t)+.006*Math.sin(22*a-3*t);
      const r = (coat?.184:.177) + (coat ? .109 : .045)*t + fold*(.4+t)*(coat?1:T.MathUtils.smoothstep(t,.25,.47)) + (coat?.022:.014)*Math.sin(3.4*t);
      const x = Math.sin(a), z = Math.cos(a);
      const rise = t*t*Math.max(0, z)*(coat ? .183 : .098)*Math.max(0, .5+x);
      p.setXYZ(j*(count+1)+i, r*x, 1.058 - t*(coat ? .565 : .293) + .013*Math.sin(5*a+3*t)+rise,
        (r*.84 + .078*t)*z - (coat ? .122 : .025)*t*t + rise);
    }
  }
  g.computeVertexNormals();
  cloth.add(g, coat ? 0x253831 : 0x2f4962);
  // The linen sash is one continuous wrap against the hem, with a
  // fine selvedge. Narrowing the skirt above keeps its folds inside.
  if(!coat){
    const wrap=new T.PlaneGeometry(1,1,88,12),v=wrap.attributes.position;
    for(let j=0;j<=12;j++)for(let i=0;i<=88;i++){
      const a=i*tau/88,h=j/12,k=.011*h+.0017*Math.sin(17*h+a);
      v.setXYZ(j*89+i,(.193+k)*Math.sin(a),1.062-.056*h+.007*Math.sin(a-.8),(.168+k)*Math.cos(a));
    }
    wrap.computeVertexNormals();cloth.add(wrap,0x8d3220);
  }
  for (let i = 0;i<6;i++) {
    const path: Point[] = [];
    for (let j = 0;j<36;j++) {
      const a = j*tau/36;
      path.push(coat?[.199*Math.sin(a), 1.052-.009*i+.019*Math.cos(a-2), .161*Math.cos(a)]:
        [(.194+.002*i)*Math.sin(a),1.057-.0093*i+.007*Math.sin(a-.8),(.169+.002*i)*Math.cos(a)]);
    }
    cloth.line(path, coat?.006:.0024, coat ? 0x38241a : i===2 ? 0xcb7442 : 0x9b3324, 48, true);
  }
  if (!coat) for (const x of [.075, .09]) {
    cloth.line([[x, 1, .15], [x+.04, .91, .215], [x+.018, .835, .253], [x+.058, .762, .24]], .012, 0x9b3222);
  }
  const mesh = cloth.finish(new T.Group(), new T.MeshStandardMaterial({vertexColors:true, side: T.DoubleSide, roughness:.94}));
  const {position:pos,color:col}=mesh.geometry.attributes;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const soil=1-T.MathUtils.smoothstep(y+.036*Math.sin(x*179+z*65)+.019*Math.cos(y*233+x*143),coat?.5:.74,coat?.66:.86);
    const d=1-.69*soil;
    col.setXYZ(i,d*col.getX(i)+.041*soil,d*col.getY(i)+.022*soil,d*col.getZ(i)+.012*soil);
  }
  rig.attach('pelvis', mesh);
  return mesh;
}

export function grip(rig: Walker, side: 'L'|'R', k: number) {
  const s = side === 'L' ? 1 : -1;
  for (let i = 2;i<=5;i++) {
    rig.turn('d'+i+'1'+side, (3.5-i)*.045, 0, -s*(.26+.73*k));
    rig.turn('d'+i+'2'+side, 0, 0, -s*(.38+.96*k));
    rig.turn('d'+i+'3'+side, 0, 0, -s*(.16+.49*k));
  }
  rig.turn('d11'+side, .38*k, .02*s, -.08*s);
  rig.turn('d12'+side, .54*k, .17*s, -.18*s);
  rig.turn('d13'+side, .64*k,-.14*s);
}

// Wooden hames on a stuffed pad, rawhide bindings, two traces. The handle
// goes through the fingers and follows the actual MCP joint of the driver.
function collar(rig: Walker) {
  const b = new Batch(), c = 0x422419, flax = 0xbc8b54;
  const path: Point[] = [];
  for (let i = 0;i<42;i++) {
    const a = tau*i/42;
    path.push([Math.sin(a)*(.232-.053*Math.cos(a)), .342*Math.cos(a)-.405, 0]);
  }
  b.line(path, .06, 0x3a241a, 68, true);
  for (const s of [-1, 1]) {
    const arc: Point[] = [[s*.01, -.062, .034], [s*.125, -.105, .04], [s*.22, -.267, .063], [s*.27, -.52, .07], [s*.19, -.713, .065], [s*.05, -.82, .058]];
    b.line(arc, .035, 0x895432, 34);
    b.line(arc.map(([x, y, z])=>[x*.98, y, z+.03]), .006, 0xbd8054, 36);
    for (const h of [.282, .49, .565]) {
      const x = h === .282 ? .221 : .266;
      b.line([[s*(x-.059), -h, -.027], [s*(x-.037), -h, .089], [s*(x+.032), -h, .096], [s*(x+.041), -h, -.021]], .015, c, 18, true);
      b.oval([s*x, -h, .102], [.009, .009, .005], 0xd0a45d);
    }
    b.line([[s*.26, -.492, 0], [s*.32, -.56, -.18], [s*.317, -.66, -.36], [s*.253, -.82, -.164], [s*.255, -.56, .01]], .014, c);
    b.line([[s*.11, -.116, 0], [s*.078, -.026, .007], [0, 0, 0]], .012, flax);
  }
  for (let i = 0;i<4;i++) b.stick([-.115, -.781-.01*i, .09], [.115, -.775-.01*i, .09], .007, flax);
  const o = b.finish(rig.man);
  o.position.set(.209, .706, .018);
  o.rotation.set(.09, -.53, .12);
  rig.attach('handL', o);
  return o;
}

function beard(rig: Walker) {
  const b = new Batch(), random = dice(977);
  for (let j = 0;j<200;j++) {
    const a = (random()-.5)*2.85, w = Math.cos(a), x = Math.sin(a)*.066, z = .064+.073*w;
    const y = 1.597-.031*w+.009*random(), length = .039+.05*w*random();
    b.line([[x, y, z-.003], [x*1.02, y-.025, z+.008], [x*.85, y-length*.85, z+.01], [x*.77+.005*random(), y-length, z+.008*random()]], .0018+random()*.002, [0x412a1c, 0x512f1d, 0x65452c, 0x39251a][j%4], 4);
  }
  rig.attach('skull', b.finish(new T.Group()));
}

// Hem, neck and gaze are independent of the direction of travel.
export interface Actor {
  body: Walker;
  harness: T.Mesh | null;
  paper: T.Object3D | null;
  hem: T.Mesh;
  rest: Record<string,T.Quaternion>;
  at: T.Vector3;
  yaw: number;
  handle: T.Vector3;
}
export function greeters(root: T.Group, assets: Wardrobe, eye: T.Vector3) {
  const feet: T.Vector3[] = [], cast: Actor[] = [];
  for (const master of [false, true]) {
    const r = master ? person(assets, 2, 'bare', 0x284432, 0x392d28) : person(assets, 0, 'cap', 0x334d6b, 0x37425c);
    const { man, turn } = r;
    // Reuse the rig, but give the keeper greying temples, a darker collar
    // and turned-back cuffs. The stitched shirts have their own trim.
    lamplight(r,master);
    const coat = tailor(r,master);
    const compile = coat.material.onBeforeCompile;
    coat.material.onBeforeCompile = function(shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.dyes.value[1].set(master ? 0x563e28 : 0x24435b);
    };
    const hem=skirt(r, master);
    let paper:T.Object3D|null=null;
    const harness = master ? null : collar(r);
    if (master) {
      // A folded sheaf under his thumb. Pages have different exposed edges.
      const papers = new Batch();
      for (let i = 0; i<6; i++) {
        papers.box([.209+i*.002, .685, .028+i*.0019], [.002, .193+.002*i, .282], i%2 ? 0xe3c792 : 0xb39261, [.126, 0, .019*i]);
      }
      papers.box([.204, .685, .032], [.009, .211, .296], 0x653720, [.126, 0, 0]);
      papers.box([.228, .685, .032], [.009, .211, .296], 0x583322, [.126, 0, 0]);
      papers.stick([.216, .562, .164], [.216, .599, -.128], .018, 0x552c1a);
      paper=papers.finish(new T.Group());
      r.attach('handL',paper);
    } else {
      beard(r);
      const wrap = new Batch();
      for (const s of [-1, 1]) {
        for (let j = 0;j<16;j++) {
          const y = .13+.019*j, x = s*.103;
          const radius = .068+.018*Math.sin(j*.16);
          wrap.stick([x, y, -.013], [x, y+.023, -.013], radius, j%4 ? 0x3e2d22 : 0x31221b, radius-.003, 18);
        }
        const strips = wrap.finish(new T.Group());
        r.attach(s===1?'shinL':'shinR', strips);
      }
    }
    const x = master ? -1.42 : -4.91, z = master ? -.93 : -.76;
    const look = Math.atan2(eye.x-x, eye.z-z);
    const yaw = look + (master ? .21 : .42);
    man.rotation.y = yaw;
    const lean = master ? .112 : .335, twist = master ? .16 : -.14;
    turn('spine', lean*.6, twist*.47, .047);
    turn('chest', lean*.4, twist*.53, master ? -.071 : .073);
    turn('neck', -lean*.8, (look-yaw-twist)*.36);
    turn('skull', -lean*.2-Math.atan2(eye.y-1.58, Math.hypot(eye.x-x, eye.z-z)), (look-yaw-twist)*.64, master ? .053 : -.12);
    if (master) {
      turn('thighL', -.4, .07, .076); turn('shinL', .24); turn('footL', .17);
      turn('thighR', .19, -.07, -.13); turn('shinR', .19); turn('footR', .04);
      turn('upperR', -1.24, -.48, -.48); turn('armR', -1.1, .08, -.18); turn('handR', -.17, -.46, -.21);
      turn('upperL', .32, -.13, .42); turn('armL', -1.29, -.25); turn('handL', .32, -.46, -.15);
    } else {
      turn('thighL', -.94, -.11, .09); turn('shinL', 1.12); turn('footL', -.06);
      turn('thighR', .08, -.09, -.053); turn('shinR', .33); turn('footR', .26);
      turn('upperR', -.45, .25, -.32); turn('armR', -1.46, .14, .1); turn('handR', .07, .22);
      turn('upperL', -.26, -.01, .48); turn('armL', -1.42, -.031); turn('handL', -.22, -.39);
    }
    grip(r, 'L', master ? .39 : 1); grip(r, 'R', master ? .015 : 1.09);
    man.scale.setScalar(master ? 1.05 : .996);
    man.position.set(x, 0, z);
    man.updateMatrixWorld(true);
    const boots = man.getObjectByName('Boots') as T.SkinnedMesh;
    const v = new T.Vector3();
    let ground = Infinity;
    for (let j = 0;j<boots.geometry.attributes.position.count;j++) ground = Math.min(ground, boots.getVertexPosition(j, v).applyMatrix4(boots.matrixWorld).y);
    man.position.y = .009-ground;
    man.traverse(o=> {if (o instanceof T.Mesh) o.castShadow = true;});
    man.name = master?'torzhok-master':'torzhok-driver';
    root.add(man);
    const handle = harness ? r.bones.handL.worldToLocal(harness.getWorldPosition(new T.Vector3())) : new T.Vector3();
    const rest:Record<string,T.Quaternion>={};
    for(const [name,bone] of Object.entries(r.bones)) rest[name]=bone.quaternion.clone();
    cast.push({body:r, harness, paper, hem, rest, at:man.position.clone(), yaw, handle});
    if (harness) {
      root.attach(harness);
      harness.rotation.set(-.19, -.34, .276);
    }
    man.updateMatrixWorld(true);
    for (const leg of ['L', 'R']) {
      const sole = r.bones['foot'+leg].getWorldPosition(new T.Vector3());
      feet.push(sole);
    }
  }
  return {feet, driver:cast[0], master:cast[1]};
}

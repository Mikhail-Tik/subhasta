import type { Scene, ShaderMaterial, Vector4 } from 'three';
import type { Masonry } from '../plan1812';
import { grassVertexShader } from '../trees';
import type { Workshop } from './workshop';

const lime = 0xd4bd97, brick = 0x995543, wood = 0x473329;

/** The road under the Dnieper tower runs north to south. Dimensions of the passage are a
 * reconstruction, shared by the portal, vault and the pedestrian's collision test. */
export const portal = { radius: 2.3, spring: 6.6, half: 5.5, front: 8.5 };
export const dnieperGate = (m: Masonry) => m.towers.find(t => t.gate && t.name.startsWith('Днепровская'));

// Вороновский, 1912, с. 125, smolensk-city1912.png. The first paving spans
// z = −855…−849 at x = 12. The bend from the vault between the lots is a допущение.
export const gateLane = { start: 6, end: 24, west: 9.2, join: 35, finish: 39 };
const axis = (z: string) => {
  const { start, end, west } = gateLane;
  return `(.023*min(${z},0.) + ${west.toFixed(2)}*smoothstep(${start}.,${end}.,${z}))`;
};

/* The bend and the ground worn down beside the gate — допущение.
 * Both the grass and the earth take their distance from the same track.
 * Keep clumps on the outskirts and the street mask from the plan. */
const apron = (at: string, x: number, z: number) => /* glsl */ `
        vec2 q = ${at} - vec2(${x.toFixed(3)},${z.toFixed(3)});
        float verge = abs(q.x+${axis('q.y')});
        // A narrower shoulder from the bridge, spreading as the carts
        // approach the wall. Keep the turf between the worn patches.
        float shoulder = 0.;
        if (q.y < 0. && q.y > -93. && verge < 14.) {
          float splay = 3.7*smoothstep(-26.,-8.,q.y) + 1.4*(1.-smoothstep(-77.,-59.,q.y));
          float widthM = 3.95+splay+.56*sin(.27*q.y+.92*q.x)+.45*sin(.61*q.y-.32*q.x);
          shoulder = (1.-smoothstep(widthM-.9,widthM+2.45,verge))
                     * smoothstep(-93.,-75.,q.y)*(1.-smoothstep(-8.,0.,q.y));
        }
        float yardWear = max(shoulder, smoothstep(3.,8.,q.y)*(1.-smoothstep(32.,43.,q.y))
                       * (1.-smoothstep(7.,15.,verge)));`;

/* Допущение. Сбитый ящик, доски, солома и бой кирпича на обочинах.
 * Off the cart track, each loose item sits on its own patch of ground. */
export function roadside(k: Workshop, gate: { x: number; z: number }): void {
  const ground = k.ground;
  const plank = (x: number,z: number,angle: number,len: number,w: number,colour: number) => {
    const dx = len*.5*Math.cos(angle), dz = len*.5*Math.sin(angle);
    const a = ground.heightAt(x-dx,z-dz), b = ground.heightAt(x+dx,z+dz);
    k.at(x,z,angle,(a+b)*.5);
    k.box(colour,0,.015,0,len,.039,w,Math.atan2(b-a,len),'timber');
  };
  const x = gate.x + 2.48, z = gate.z + 18.4;
  k.at(x,z,.46);
  for (let i=-1; i<=1; i++) k.box(0x805433,0,.025,i*.146,.76,.062,.14,0,'timber');
  for (const s of [-1,1]) {
    for (const d of [-1,1]) k.box(0x5b3823,.31*s,.164,.173*d,.067,.35,.056,0,'timber');
    for (let j=0; j<3; j++) {
      k.box(0x9e7044,.36*s,.094+.094*j,0,.035,.081,.439,0,'timber');
      if (j < 2 || s > 0) k.box(j===1 ? 0x83502e : 0xa97a4d,0,.094+.094*j,.214*s,.758,.081,.034,0,'timber');
    }
  }
  plank(x-.55,z-.61,-.37,.81,.114,0xba905b);
  plank(x+.68,z-.22,1.34,.95,.12,0x755038);
  plank(gate.x-4.86,gate.z+28.7,.89,1.29,.153,0x946b43);
  plank(gate.x-4.31,gate.z+29.2,1.69,.69,.12,0x735133);
  for (const [u,v,r] of [[2.2,17.4,1.7],[-4.58,29.8,.73],[6.95,16.1,1.13],[-6.86,10.5,.88]] as const) {
    for (let i=0; i<21; i++) {
      const a = i*2.4+v, b = r*Math.sqrt((i+.5)/21);
      const px = gate.x+u+b*Math.cos(a), pz = gate.z+v+b*Math.sin(a);
      k.at(px,pz,3.1*Math.sin(a*8.3));
      const s = .63+.31*Math.sin(i*71.6+v);
      if (i%3 === 0) k.box(i%2 ? brick : 0x937156,0,.024*s,0,.211*s,.082*s,.13*s,.13,'ashlar');
      else k.box(i%4 ? 0xb09961 : wood,0,.005,0,.276*s,.014,.027*s,.032,'timber');
    }
  }
}

/** The plan notes the church over the gate. Its openings and trim, and
 * the wear on the approach below, are editorial reconstructions (U). */
export function smolensk(scene: Scene, k: Workshop, m: Masonry) {
  const gate = dnieperGate(m);
  if (!gate) return;
  // works.ts builds open-bottomed plank roofs, 1.5 m below nominal height.
  for (const t of m.towers) {
    if (t.tent != null) continue;
    const round = t.shape === 'round', size = round ? 14.15 : 12.18;
    k.at(t.x, t.z);
    k.put(round ? 'post' : 'box', wood, 0, t.height - 1.74, 0, size, .62, size, 0, 0, 'timber');
    k.put(round ? 'post' : 'box', 0xa28569, 0, t.height - 2.16, 0, size - .39, .28, size - .39, 0, 0, 'limestone');
  }
  // The closed trace has two different end normals. Bond the last corner.
  const wall = m.walls[0];
  if (wall?.pts.length) {
    const a = wall.pts[0], b = wall.pts[wall.pts.length - 1];
    if (a.x === b.x && a.z === b.z) {
      k.at(a.x, a.z);
      k.box(brick, 0, wall.height / 2 - .55, 0, wall.thickness, wall.height + 1, wall.thickness, 0, 'ashlar');
    }
  }

  k.at(gate.x, gate.z);
  const h = gate.height - 1.5;
  const arch = (x: number, y: number, z: number, r: number, w: number) => {
    for (let i = 0; i < 19; i++) {
      const a = (i + .5) * Math.PI / 19;
      k.box(i % 3 ? lime : 0xbfa686, x + r * Math.cos(a), y + r * Math.sin(a), z,
        i === 9 ? w * 1.44 : w, r * .171, .54, a, 'limestone');
    }
  };
  // Match the vault's spring line and width. The portal projects three
  // metres from the shaft, leaving the existing passage and pick intact.
  for (const s of [-1, 1]) {
    // Leave the reveal to the brick lining of the vault in works.ts.
    k.box(brick, 4.06*s, 4.82, -7, 3.32, 11.62, 3.05, 0, 'ashlar');
    k.box(0x957d67, 4.15*s, .22, -7.1, 3.42, 2.26, 3.27, 0, 'ashlar');
    k.box(lime, 2.55*s, 3.17, -8.66, .66, 6.89, .72, 0, 'ashlar');
    for (const y of [1.2,6.57]) k.box(lime, 2.65*s, y, -8.72, 1.16, .38, .91);
    k.box(0xb37859, 5.1*s, h - 7.84, -5.48, .68, 13.95, .47, 0, 'ashlar');
  }
  for (let i = -9; i <= 9; i++) {
    const x = i * .24, bottom = portal.spring + Math.sqrt(portal.radius ** 2 - Math.max(0, Math.abs(x) - .12) ** 2);
    k.box(brick, x, (10.6 + bottom)/2, -6.98, .24, 10.6 - bottom, 3.06);
  }
  arch(0, 6.6, -8.67, 2.55, .69);
  k.box(lime, 0, 10.66, -7.07, 11.94, .49, 3.93, 0, 'limestone');
  for (const y of [13.4,h-1.56]) k.box(lime, 0, y, 0, 11.65, .42, 11.65, 0, 'limestone');
  for (const x of [-3.18,0,3.18]) {
    k.box(0x352827, x, 18.63, -5.55, 1.83, 4.86, .22);
    k.put('post', 0x352827, x, 21, -5.55, 1.84, .21, 1.84, 0, Math.PI/2);
    k.box(0x384049, x, 18.6, -5.67, 1.48, 4.43, .09, 0, 'glass');
    for (const s of [-1,1]) k.box(lime, x+s, 18.54, -5.63, .27, 5.04, .45);
    k.box(lime, x, 16, -5.71, 2.55, .32, .71);
    arch(x, 21, -5.66, .99, .32);
  }
  for (let i = -8; i <= 8; i++) k.box(wood, i*.67, h-.88, -5.75, .29, .74, .85, 0, 'timber');

  // Reuse the city shader's stone relief and wet joints, with packed
  // earth showing through at the edges and in the two wheel tracks.
  const original = new Map<ShaderMaterial, { fragment: string; vertex: string; lane?: Vector4 }>();
  scene.traverse(o => {
    if (!('material' in o)) return;
    const mat = o.material as ShaderMaterial;
    if (!mat?.uniforms?.uCityOn || original.has(mat)) return;
    const lane = mat.uniforms.uLane?.value as Vector4 | undefined;
    original.set(mat, { fragment: mat.fragmentShader, vertex: mat.vertexShader, lane: lane?.clone() });
    if (lane) {
      lane.set(gate.x, gate.z - 103, gate.z + gateLane.finish, 3.6);
      const beyond = 'vec2 buv = (xz - uBrookRect.xy) / uBrookRect.zw;';
      mat.vertexShader = grassVertexShader(axis(`(xz.y - (${gate.z.toFixed(3)}))`))
        .replace(beyond, `${apron('xz',gate.x,gate.z)}
          h *= 1.-.985*yardWear;
          ${beyond}`);
      mat.needsUpdate = true;
      return;
    }
    mat.fragmentShader = mat.fragmentShader.replace('vec3 m = texture(uCity, cuv).rgb;', /* glsl */ `
        vec3 m = texture(uCity, cuv).rgb;
        ${apron('p',gate.x,gate.z)}
        float track = abs(q.x+${axis('q.y')}+.36*(patchTone-.5)+.11*grit);
        float path = (1.-smoothstep(2.5,3.85,track+grit*1.34))
                    * smoothstep(-103.,-83.,q.y)*(1.-smoothstep(${gateLane.join}.,${gateLane.finish}.,q.y));
        float rut = (1.-smoothstep(.045,.18,abs(track-.73)))*path*closeUp;
        float wear = smoothstep(1.48,2.89,track+.92*grit);
        m.rb = mix(m.rb,vec2(.88+.31*grit-.36*wear-.23*rut,0.),path);`)
      .replace('vec3 grass = openLand(p, span);', /* glsl */ `
        vec3 grass = openLand(p, span);
        if (yardWear > 0.) {
          float bareSoil = smoothstep(.0,.84,yardWear+.65*grit);
          float line = q.y + .21*q.x + .87*(grain.x-.5);
          float stepPath = 1.-smoothstep(.4,1.58,abs(line-17.+.23*grain.y));
          // Work in metres from the gate, before multiplying by grain
          // frequency. The hash loses low bits at world coordinates.
          vec2 dirt = mat2(.8,.6,-.6,.8)*q;
          float scuff = n2(dirt*3.31+grain.x);
          float damp = smoothstep(.24,.93,.57*grain.x+.43*scuff-.08);
          vec3 soil = mix(vec3(.48,.392,.281), vec3(.32,.25,.195),damp);
          float dust = (n2(dirt*28.+scuff)-.5)*(1.-smoothstep(.018,.06,span));
          soil *= .92+.18*(n2(q*8.+scuff)-.5)+.46*grit+.47*dust+.15*stepPath;
          float stone = smoothstep(.68,.8,scuff+.39*dust);
          soil = mix(soil,vec3(.55,.49,.423),stone*detail*.53);
          if (shoulder > 0.) {
            float scuffed = abs(verge-3.7-.41*sin(q.y*.4)-.46*(grain.y-.5));
            float printK = smoothstep(.27,.65,grain.x+.23*grit);
            soil = mix(soil, vec3(.57,.47,.34), .33+.13*grain.y);
            soil *= 1.-.18*(1.-smoothstep(.045,.31,scuffed))*closeUp*printK;
            bareSoil *= smoothstep(.055,.51,shoulder+.47*grit);
          }
          grass = mix(grass,soil,bareSoil);
        }`)
      .replace('vec3 earth =', 'cob *= 1.-.24*rut; vec3 earth = (1.-.24*rut)*');
    mat.needsUpdate = true;
  });
  return () => original.forEach(({ fragment, vertex, lane }, mat) => {
    if (lane) (mat.uniforms.uLane!.value as Vector4).copy(lane);
    mat.fragmentShader = fragment; mat.vertexShader = vertex; mat.needsUpdate = true;
  });
}

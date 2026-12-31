import { pocket } from './pocket';
import { inflate, unfold } from './cavalry';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import riders from './riders.gz?url&no-inline';
import full from './maps.gz?url&no-inline';

// One request before the first frame: the three models and the fabrics at
// half their side. The full fabrics are fetched once the scene is on the
// screen, and only where the screen is large enough to tell them apart.
async function pack(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Не удалось загрузить модели гонца');
  return unfold(await inflate(await response.arrayBuffer()));
}

async function picture(bytes: Uint8Array<ArrayBuffer>) {
  const image = new Image(), url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
  image.src = url;
  await image.decode();
  URL.revokeObjectURL(url);
  return image;
}

// Decode local assets once, before the first visible pose.
export async function wardrobe() {
  const maps: Record<string, T.Texture> = {};
  const loader = new GLTFLoader();
  const { models, light, maps: fabrics } = await pack(riders);
  const [[horse, man, rear]] = await Promise.all([
    Promise.all(models.map(m => loader.parseAsync(m, ''))),
    Promise.all(fabrics.map(async ({ name, bytes }) => {
      const map = maps[name] = new T.Texture(await picture(bytes));
      map.name = name;
      map.flipY = false;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.anisotropy = 2;
      if (['aksel', 'light', 'beard'].includes(name)) map.colorSpace = T.SRGBColorSpace;
      map.needsUpdate = true;
    })),
  ]);
  if (pocket) [horse, man].forEach(({ scene }, i) => scene.traverse(o => {
    const faces = light[i].get(o.name);
    if (faces && o instanceof T.Mesh) o.geometry.setIndex(new T.BufferAttribute(faces, 1));
  }));
  return { maps, horse: horse.scene, person: (near: boolean) => clone(near ? man.scene : rear.scene) };
}

// Swap in one fabric per call to `next`, so no single frame pays for all.
export async function sharpen(maps: Record<string, T.Texture>, next: () => Promise<boolean>) {
  for (const { name, bytes } of (await pack(full)).maps) {
    const image = await picture(bytes);
    if (!await next()) return;
    // The storage of a texture has a fixed size. Give it up first.
    maps[name].dispose();
    maps[name].image = image;
    maps[name].needsUpdate = true;
  }
}
export type Wardrobe = Awaited<ReturnType<typeof wardrobe>>;

export type Fabric = [colour: number, texture: string, repeat: number, dirt: number];
const bundles = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
// All six pieces in an export share one bind space. Submit clothes using
// the same maps together, but retain the dye and wear of each panel.
export function dress(man: T.Object3D, colours: Record<string, Fabric>, maps: Wardrobe['maps'], seed: number) {
  function group(names: string[]) {
    const parts = names.map(name => man.getObjectByName(name) as T.SkinnedMesh);
    const first = parts[0], original = first.geometry;
    let g = bundles.get(original);
    if (!g) {
      g = parts.length === 1 ? original.clone() : mergeGeometries(parts.map(o => o.geometry));
      if (first.name === 'Coat') {
        const p = g.getAttribute('position'), colour = g.getAttribute('color');
        const legs = p.count - parts[2].geometry.attributes.position.count;
        // Short folds pull towards the armhole and the two rows of
        // buttons. Work on the coat alone, before the skeleton bends it.
        const ridge = (d: number) => Math.exp(-d * d) - .66 * Math.exp(-((d + 1.36) ** 2));
        for (let i = 0; i < original.attributes.position.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          if (y < 1.135 || y > 1.44 || z < .018) continue;
          const u = Math.abs(x), sign = Math.sign(x);
          const h = y + .007 * sign + .017 * Math.cos(26 * x);
          const chest = T.MathUtils.smoothstep(u, .036, .092) * (1 - T.MathUtils.smoothstep(u, .14, .189));
          const fold = ridge((h - 1.256 - .55 * u) * 79) + .63 * ridge((h - 1.19 - .74 * u) * 104)
            + .47 * ridge((u + .28 * y - .482) * 124);
          const sleeve = T.MathUtils.smoothstep(u, .163, .195);
          const crease = ridge((y + .42 * u - 1.446 - .009 * sign) * 74)
            + .52 * ridge((y - .68 * u - 1.153) * 92);
          const tension = T.MathUtils.smoothstep(z, .018, .071) * T.MathUtils.smoothstep(y, 1.135, 1.2)
            * (1 - T.MathUtils.smoothstep(y, 1.385, 1.44)) * (fold * chest + crease * sleeve);
          p.setZ(i, z + .0065 * tension);
          const shade = 1 + .19 * tension;
          // The exported dye is normalized Uint16. A highlight above
          // unity would wrap around to black when written back.
          colour.setXYZ(i, Math.min(1, colour.getX(i) * shade),
            Math.min(1, colour.getY(i) * shade), Math.min(1, colour.getZ(i) * shade));
        }
        // Relax the all-around compression toward the pattern of the
        // sleeve / breeches. Keep shorter oblique folds on the inside.
        for (let i = 0; i < p.count; i++) {
          const leg = i >= legs, x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          if (leg ? y < .446 || y > .90 : Math.abs(x) < .162 || y < .878 || y > 1.22) continue;
          const side = Math.sign(x), dx = Math.abs(x) - (leg ? .101 : .232);
          const dz = z - (leg ? .004 : .011);
          const angle = Math.atan2(dx, dz);
          const h = leg ? (y - .45) / .43 : Math.min(1, (y - .88) / .17);
          const w = leg ? .074 + h * .022 : .055 + .015 * h;
          const d = leg ? .088 + .034 * h : .062 + .011 * h;
          const radius = Math.hypot(dx / w, dz / d);
          const relief = leg ? .9 + .062 * Math.sin(3 * angle - 15 * y) : .54 + .25 * Math.sin(2 * angle + 17 * y + side);
          const relax = T.MathUtils.smoothstep(y, leg ? .45 : .88, leg ? .49 : .93)
            * (1 - T.MathUtils.smoothstep(y, leg ? .78 : 1.12, leg ? .89 : 1.22));
          const f = 1 + relief * relax * (1 / Math.max(.62, radius) - 1);
          const slant = leg ? 0 : relax * (.012 * Math.sin(angle + side * 13 * y) + .008 * Math.cos(2 * angle - 9 * y));
          p.setXYZ(i, x + side * dx * (f - 1), y + slant, z + dz * (f - 1));
          const light = (leg ? .8 : .35) * relax * ((leg ? .7 : .83) - colour.getX(i));
          colour.setXYZ(i, colour.getX(i) + light, colour.getY(i) + light, colour.getZ(i) + light);
        }
        for (let i = 0; i < legs; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          if (y < .794 || y > .94 || Math.abs(x) < .17 || Math.abs(z - .012) > .083) continue;
          const axis = Math.sign(x) * .233;
          const f = .685 + .315 * T.MathUtils.smoothstep(y, .793, .901);
          p.setXYZ(i, axis + f * (x - axis), y, .012 + f * (z - .012));
        }
        g.computeVertexNormals();
        // A UV cut must not split the highlights along the thigh.
        // The halves keep their own texture coordinates and bone weights.
        const seams = new Map<number, number>(), n = g.getAttribute('normal');
        const v = new T.Vector3(), other = new T.Vector3();
        for (let i = legs; i < p.count; i++) {
          const key = Math.round(1e4 * p.getX(i)) + 1e4 * (Math.round(1e4 * p.getZ(i)) + 1e4 * Math.round(1e4 * p.getY(i)));
          const a = seams.get(key);
          if (a === undefined) { seams.set(key, i); continue }
          v.fromBufferAttribute(n, a).add(other.fromBufferAttribute(n, i)).normalize();
          n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(i, v.x, v.y, v.z);
        }
      }
      const panel = new Uint8Array(g.getAttribute('position').count);
      let offset = 0;
      parts.forEach(({ geometry }, i) => {
        const n = geometry.getAttribute('position').count;
        panel.fill(i, offset, offset + n);
        offset += n;
      });
      g.setAttribute('panel', new T.BufferAttribute(panel, 1));
      bundles.set(original, g);
    }
    first.geometry = g;
    first.userData.dyes = names.map(name => new T.Color(colours[name][0]));
    first.material = surface(maps, names.map(name => colours[name]), seed);
    for (const part of parts.slice(1)) part.removeFromParent();
  }
  group(['Coat', 'Facing', 'Breeches']);
  group(['Boots']);
  if (colours.Hands[1] === 'hide') {
    group(['Face']);
    group(['Hands']);
  } else group(['Face', 'Hands']);
}

function surface(maps: Wardrobe['maps'], fabric: Fabric[], seed: number) {
  const [, kind, detail] = fabric[0];
  const dyes: T.Color[] = [], conditions: T.Vector3[] = [];
  for (let i = 0; i < 3; i++) {
    const [colour, , repeat, dirt] = fabric[i] ?? fabric[0];
    dyes.push(new T.Color(colour));
    conditions.push(new T.Vector3(seed, repeat, dirt));
  }
  const flesh = !['wool', 'hide'].includes(kind);
  const mat = new T.MeshStandardMaterial({
    vertexColors: !flesh && detail < 9, side: T.DoubleSide, map: maps[kind], roughness: flesh ? .79 : .94,
    normalMap: maps[flesh ? 'skinN' : kind + '-NR'], roughnessMap: maps[flesh ? 'skinR' : kind + '-NR'],
  });
  mat.normalScale.setScalar(flesh ? .49 : .67);
  mat.customProgramCacheKey = () => flesh ? 'skin' : 'woven';
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      dyes: { value: dyes }, conditions: { value: conditions },
      grit: { value: maps.earth }, nap: { value: maps[kind + '-H'] ?? maps.skinR },
    });
    shader.vertexShader = /* glsl */ `
      uniform vec3 dyes[3], conditions[3];
      attribute float panel;
      flat varying vec3 wear, dye;
      varying vec3 vRest;
    ` + shader.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      vRest=position;
      int chosen=int(panel+.5);
      dye=dyes[chosen];
      wear=conditions[chosen];
    `);
    shader.fragmentShader = /* glsl */ `
      flat varying vec3 wear, dye;
      varying vec3 vRest;
      uniform sampler2D grit, nap;
    ` + shader.fragmentShader
        .replace('#include <map_fragment>', /* glsl */ `
        diffuseColor.rgb *= dye;
        vec2 tc = vMapUv * wear.y;
        if(wear.y>9.)tc=vec2(4.8*vRest.y,(vRest.z+vRest.x*.26)*4.8);
        vec3 base = texture2D(map,tc).rgb;
        vec2 rub = vec2(vRest.x+vRest.z*.57,vRest.y-vRest.z*.24) + wear.x;
        float smut = texture2D(grit,rub*2.).r*.58 + texture2D(grit,rub*4.).r*.42;
        float stain = smoothstep(.225,.46,smut)*wear.z;
        ` + (flesh ? /* glsl */ `
          float brow = smoothstep(1.605,1.7,vRest.y);
          float cheek = exp(-pow(abs(abs(vRest.x)-.038)*31.,2.)-pow(abs(vRest.y-1.607)*47.,2.));
          float shadow = smoothstep(1.48,1.56,vRest.y);
          float soot = (1.-smoothstep(.204,.369,smut))*.32*wear.z;
          diffuseColor.rgb *= base*vec3(.76,1.21,1.36)*(1.-.49*brow)*(.38+.62*shadow);
          diffuseColor.rgb *= (1.-soot)*mix(vec3(1.),vec3(.92,.68,.62),cheek);
        ` : /* glsl */ `
          float napShade=texture2D(nap,tc).r;
          if(wear.y==3.5 && vRest.y>1.18){
            // The rolled seam travels around the sleeve with the cloth.
            float join=abs(vRest.x)-.182+.018*cos((vRest.y-1.31)*14.)-.105*vRest.z;
            float width=max(.0017,fwidth(join));
            float seam=exp(-pow(abs(join)/width,2.));
            float lip=exp(-pow(abs(join-.0031)/width,2.));
            float edge=smoothstep(1.185,1.29,vRest.y);
            float fibre=texture2D(grit,rub*1.32).r;
            diffuseColor.rgb*=(1.+edge*(.23*lip-.47*seam))*(.75+.49*fibre);
          }
          if(wear.y>9.){
            float stress=1.-smoothstep(.0,.025,abs(vRest.y-.778));
            float creases=sin(409.*vRest.y+51.*vRest.z+1.6*sin(83.*vRest.z));
            diffuseColor.rgb*=vec3(.67,.857,.902);
            diffuseColor.rgb*=.93+stress*(.12*creases-.22*pow(max(.0,-creases),4.));
          }
          float grime=(1.-smoothstep(.34,1.22,vRest.y))*.74+.26;
          diffuseColor.rgb *= clamp(.22+base*1.42+.33*napShade,.32,1.36);
          if(wear.y>9.) diffuseColor.rgb *= clamp(.38+.91*napShade+.7*(smut-.34),.4,1.13);
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.139,.092,.057)*(.52+smut),min(.84,grime*stain));
        `))
        .replace('#include <opaque_fragment>', /* glsl */ `
        if(wear.y>9.) outgoingLight+=diffuseColor.rgb*(.073+.085*normal.y*normal.y);
        #include <opaque_fragment>
      `)
        .replace('#include <roughnessmap_fragment>', /* glsl */ `
        float roughnessFactor = clamp(roughness*(.49+.61*texture2D(roughnessMap,tc).b),.43,.99);
      `)
        .replace('#include <normal_fragment_maps>', /* glsl */ `
        vec2 slope = texture2D(normalMap,tc).xy*2.-1.;
        normal = normalize(tbn*vec3(normalScale*slope, sqrt(max(.01,1.-dot(slope,slope)))));
      `);
  };
  if (flesh) {
    const compile = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, renderer) => {
      compile.call(mat, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', /* glsl */ `
        vec2 eyeDist=vec2(abs(vRest.x)-.0294,vRest.y-1.635)*vec2(39.,62.);
        float bounce=exp(-dot(eyeDist,eyeDist))*smoothstep(.10,.14,vRest.z);
        outgoingLight+=vec3(.109,.043,.021)*bounce;
        #include <opaque_fragment>
      `);
    };
  }
  return mat;
}

// Rotations entered in the axes of the standing body. The glTF armature
// retains Blender's actual joint centres, local axes and blended weights.
export function skeleton(model: T.Object3D) {
  const bones: Record<string, T.Bone> = {};
  const rest: Record<string, T.Quaternion> = {}, parent: Record<string, T.Quaternion> = {};
  model.updateMatrixWorld(true);
  // Each GLB uses one skin. Share its bone texture across materials
  // within the same model while keeping each person's pose independent.
  let binding: T.Skeleton | undefined;
  model.traverse(o => {
    if (o instanceof T.SkinnedMesh) {
      binding ??= o.skeleton;
      o.skeleton = binding;
      // Its vertices follow the bones. The transform inside the rig is fixed.
      o.matrixAutoUpdate = false;
    }
    // A GLTFLoader can come from a second copy of Three (e.g. Node ESM
    // and the test runner). Use Three's own cross-module type flag.
    const joint = o as T.Bone;
    if (!joint.isBone) return;
    bones[o.name] = joint;
    // A finger's local matrix changes only when taking or releasing the
    // reins. Its world matrix continues to follow the moving hand.
    if (/^d[1-5][1-3][LR]$/.test(o.name)) o.matrixAutoUpdate = false;
    rest[o.name] = o.getWorldQuaternion(new T.Quaternion());
    parent[o.name] = o.parent!.getWorldQuaternion(new T.Quaternion()).invert();
  });
  const e = new T.Euler(), q = new T.Quaternion();
  function turn(key: string, x: number, y = 0, z = 0) {
    q.setFromEuler(e.set(x, y, z, 'YXZ'));
    const joint = bones[key];
    joint.quaternion.copy(parent[key]).multiply(q).multiply(rest[key]);
    if (!joint.matrixAutoUpdate) joint.updateMatrix();
  }
  function attach(key: string, item: T.Object3D) {
    bones[key].attach(item);
  }
  return { bones, turn, attach };
}

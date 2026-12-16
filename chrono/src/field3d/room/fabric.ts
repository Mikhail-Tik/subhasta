/* field3d/room/fabric.ts — a scene's building and ground from its data (types/sandbox.ts Fabric): every part a primitive in local
   metres; the parts of one material merged into one mesh, so a whole laboratory and its yard cost a dozen draws. The surface is the
   material's own painted texture (textures.ts: albedo, roughness, normal; UVs projected in world metres, so a brick is a brick's size
   on every wall), broken up by a deterministic grain and the ground's splash in the vertex colour. Until the painted texture arrives
   from its worker the material shows its plain colour. Windows show the scene's own view outside (a sky, a skyline, a river) by the
   direction one looks through them, so the panes do not read as grey cards. Nothing is fetched during a show. */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Fabric, FabricPart, Material, RoomScene } from '../../types/sandbox';
import { RELIEF, TILE } from './textures';
import { requestSurface, texturesOf } from './surfaces';
import { buildFeatures } from './baroque';

/** Colour, roughness and metalness of each material, read as 18th–19th-century surfaces: lime plaster, red brick, larch, iron. */
export const MATERIALS: Record<Material, { color: number; rough: number; metal: number; grain: number }> = {
  plaster: { color: 0xd9cfbd, rough: 0.93, metal: 0, grain: 0.06 },
  brick: { color: 0x9a4f36, rough: 0.9, metal: 0, grain: 0.14 },
  timber: { color: 0x6b4a2e, rough: 0.82, metal: 0, grain: 0.16 },
  board: { color: 0x8a6a48, rough: 0.78, metal: 0, grain: 0.12 },
  iron: { color: 0x2d2c2a, rough: 0.6, metal: 0.7, grain: 0.05 },
  copper: { color: 0xa6623a, rough: 0.45, metal: 0.85, grain: 0.06 },
  glass: { color: 0xbfd4d8, rough: 0.08, metal: 0, grain: 0 },
  stone: { color: 0x8d8a82, rough: 0.95, metal: 0, grain: 0.1 },
  snow: { color: 0xeef2f6, rough: 0.97, metal: 0, grain: 0.03 },
  roof: { color: 0x4d5a55, rough: 0.7, metal: 0.3, grain: 0.08 },
  cobble: { color: 0x6e6a63, rough: 0.96, metal: 0, grain: 0.18 },
  earth: { color: 0x5b4c3b, rough: 1, metal: 0, grain: 0.12 },
  cloth: { color: 0x5a3b33, rough: 0.98, metal: 0, grain: 0.05 },
  paper: { color: 0xe9dfc8, rough: 0.9, metal: 0, grain: 0.04 },
  water: { color: 0x34474f, rough: 0.12, metal: 0.1, grain: 0.02 },
  gilt: { color: 0xc9a04a, rough: 0.32, metal: 1, grain: 0.04 },
  ice: { color: 0xc9dbe4, rough: 0.35, metal: 0, grain: 0.05 },
  tuff: { color: 0xa86e5e, rough: 0.96, metal: 0, grain: 0.08 },
  mudbrick: { color: 0x9c7a58, rough: 0.97, metal: 0, grain: 0.1 },
  marble: { color: 0xe6e2da, rough: 0.35, metal: 0, grain: 0.03 },
  travertine: { color: 0xd6c6a4, rough: 0.82, metal: 0, grain: 0.06 },
  wallpaper: { color: 0x7a2228, rough: 0.7, metal: 0, grain: 0.02 },
  parquet: { color: 0x9a6a3c, rough: 0.55, metal: 0, grain: 0.06 },
  oak: { color: 0x5e4029, rough: 0.6, metal: 0, grain: 0.08 },
  fresco: { color: 0xd8cbb0, rough: 0.88, metal: 0, grain: 0.04 },
  bronze: { color: 0x9a7444, rough: 0.4, metal: 0.9, grain: 0.05 },
  grass: { color: 0x56683a, rough: 0.95, metal: 0, grain: 0.12 },
  tile: { color: 0xa25536, rough: 0.8, metal: 0, grain: 0.1 },
  /* the Baroque garden: clipped box and yew, the raked gravel of the walks */
  foliage: { color: 0x3c5230, rough: 0.92, metal: 0, grain: 0.16 },
  gravel: { color: 0xb3a587, rough: 0.98, metal: 0, grain: 0.12 },
};

/** The kit's geometry carries its own tint in the vertex colour; here the material (its colour or its painted texture) carries the
 *  hue, so the tint becomes a multiplier about the material's colour, and the surface gets UVs in world metres like every part. */
function asPart(g: THREE.BufferGeometry, name: Material): THREE.BufferGeometry {
  let geo = g.index ? g.toNonIndexed() : g;
  if (geo !== g) g.dispose();
  const c = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (c) {
    const base = new THREE.Color(MATERIALS[name].color);
    const lift = (v: number, b: number) => Math.min(1.6, v / Math.max(0.04, b));
    for (let i = 0; i < c.count; i++) c.setXYZ(i, lift(c.getX(i), base.r), lift(c.getY(i), base.g), lift(c.getZ(i), base.b));
  } else geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count * 3).fill(1), 3));
  if (!geo.getAttribute('glow')) geo.setAttribute('glow', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count), 1));
  if (!geo.getAttribute('uv')) boxUv(geo, TILE[name] ?? 1);
  for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color', 'glow'].includes(k)) geo.deleteAttribute(k);
  return geo;
}

/** A hash of a point: the same grain on every run and every device. */
const grain = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

function gableGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  /* a pitched roof along z: ridge at the top, eaves at the two long sides */
  const x = w / 2, z = d / 2;
  const p = [
    -x, 0, -z, x, 0, -z, 0, h, -z,  // front gable
    x, 0, z, -x, 0, z, 0, h, z,     // back gable
    -x, 0, z, -x, 0, -z, 0, h, -z, -x, 0, z, 0, h, -z, 0, h, z, // left slope
    x, 0, -z, x, 0, z, 0, h, z, x, 0, -z, 0, h, z, 0, h, -z,     // right slope
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

export function partGeometry(part: FabricPart): THREE.BufferGeometry {
  const [w, h, d] = part.size;
  let g: THREE.BufferGeometry;
  switch (part.kind) {
    case 'gable': g = gableGeometry(w, h, d); break;
    case 'cylinder': g = new THREE.CylinderGeometry(w / 2, w / 2, h, 20, 1).translate(0, h / 2, 0); break;
    case 'cone': g = new THREE.ConeGeometry(w / 2, h, 20, 1).translate(0, h / 2, 0); break;
    case 'pyramid': g = new THREE.ConeGeometry(Math.SQRT1_2, h, 4, 1).rotateY(Math.PI / 4).scale(w, 1, d).translate(0, h / 2, 0); break;
    case 'dome': g = new THREE.SphereGeometry(w / 2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, (2 * h) / w, d / w); break;
    default: g = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  }
  g = g.index ? g.toNonIndexed() : g;
  if (part.turn) g.rotateY((part.turn * Math.PI) / 180);
  g.translate(part.at[0], part.at[1], part.at[2]);
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  boxUv(g, TILE[part.material] ?? 1);
  /* the grain: lime and brick are never one flat colour; a part's lower edge darker where the ground splashes it. The colour of the
     material itself is the material's (its plain colour or its painted texture): the vertex carries only this modulation. */
  const m = MATERIALS[part.material], pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const outdoorFoot = part.material !== 'snow' && part.material !== 'glass' && part.material !== 'grass' && part.material !== 'earth';
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 1 - m.grain * 0.6 * grain(Math.floor(x * 1.3), Math.floor(y * 1.3), Math.floor(z * 1.3));
    const foot = outdoorFoot ? 0.8 + 0.2 * Math.min(1, Math.max(0, (y - part.at[1]) / 0.6)) : 1;
    const c = k * foot;
    colors[i * 3] = c; colors[i * 3 + 1] = c; colors[i * 3 + 2] = c;
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const glow = new Float32Array(pos.count).fill(part.glow ?? 0);
  g.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1));
  return g;
}

/** UVs by the face's direction, in metres over the tile: walls read their courses level, floors and roofs from above; the sign
 *  follows the face so that the relief of the normal map is lit the same way on every side. */
export function boxUv(g: THREE.BufferGeometry, tile: number) {
  const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), uv = new Float32Array(pos.count * 2);
  for (let t = 0; t < pos.count; t += 3) {
    /* one direction a triangle, from its mean normal */
    let nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < 3; k++) { nx += nor.getX(t + k); ny += nor.getY(t + k); nz += nor.getZ(t + k); }
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    for (let k = 0; k < 3; k++) {
      const x = pos.getX(t + k), y = pos.getY(t + k), z = pos.getZ(t + k);
      let u: number, v: number;
      if (ay >= ax && ay >= az) { u = x; v = ny > 0 ? -z : z; }
      else if (ax >= az) { u = nx > 0 ? -z : z; v = y; }
      else { u = nz > 0 ? x : -x; v = y; }
      uv[(t + k) * 2] = u / tile; uv[(t + k) * 2 + 1] = v / tile;
    }
  }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}

/** The view through a window as a function of direction: the sky of the hour, the scene's horizon (a town's roofs and spires, a
 *  steppe, mountains, a garden, a river), the ground. GLSL, evaluated on the pane; no picture is loaded. */
const VIEW_GLSL = `
uniform vec3 uSkyTop; uniform vec3 uSkyLow; uniform float uViewKind; uniform float uInside;
float vh(float x){ return fract(sin(x*127.1)*43758.5453); }
float vn(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(vh(i), vh(i+1.), f); }
vec3 viewOf(vec3 d){
  float az = atan(d.x, -d.z), el = d.y;
  vec3 sky = mix(uSkyLow, uSkyTop, smoothstep(-.02, .5, el));
  float h = -1.;
  vec3 far = uSkyLow*.55;
  if (uViewKind < .5) { /* city: roofs, chimneys, a spire now and then */
    float b = floor(az*28.); h = .02 + .05*vh(b) + .03*vn(az*90.);
    if (vh(b+7.) > .93) h += .12*smoothstep(.5,0.,abs(fract(az*28.)-.5));
    far = mix(uSkyLow*.45, vec3(.42,.36,.32), .35);
  } else if (uViewKind < 1.5) { h = .012 + .01*vn(az*6.); far = vec3(.48,.44,.34); }          /* steppe */
  else if (uViewKind < 2.5) { h = .03 + .09*pow(vn(az*3.), 2.) + .02*vn(az*30.); far = mix(uSkyLow, vec3(.36,.38,.44), .5); } /* mountains */
  else if (uViewKind < 3.5) { h = .05 + .05*vn(az*40.) + .03*vn(az*9.); far = vec3(.22,.28,.2); }  /* garden */
  else if (uViewKind < 4.5) { h = .015 + .02*step(.6, vn(az*20.)); far = mix(uSkyLow*.5, vec3(.3,.3,.32), .4); } /* river */
  else { float b = floor(az*14.); h = .1 + .08*vh(b); far = vec3(.38,.33,.3); }               /* street */
  vec3 col = el > h ? sky : far;
  if (el < 0.) col = uViewKind > 3.5 && uViewKind < 4.5 && el > -.2 ? mix(uSkyLow*.6, uSkyTop*.4, .5) : vec3(.35,.33,.3)*(uSkyLow.g+.2);
  return col;
}`;
const VIEW_KIND: Record<string, number> = { city: 0, steppe: 1, mountains: 2, garden: 3, river: 4, street: 5 };

export interface BuiltFabric {
  group: THREE.Group;
  /** the materials whose panes and mouths give light; set each frame from the sky and the fire */
  setLight(sky: number, fire: number): void;
  /** the colours of the sky seen through the panes, and whether the eye is inside */
  setView(top: THREE.Color, low: THREE.Color, inside: boolean): void;
  /** paint the surfaces at a size (pixels a side); each arrives on its own, the largest first */
  paint(size: number): void;
  /** how many painted surfaces are on (for the checks that wait for the finished frame) */
  readonly painted: number;
  /** each frame: the near/far detail by the eye's distance, the water's time (seconds), the haze of the skyline */
  update(eye: THREE.Vector3, seconds: number, haze: THREE.Color): void;
  /** moving water: the scene must be drawn every frame */
  readonly animated: boolean;
  /** what the sun's shadow has to cover (the buildings and the garden's tall things), or null for the default */
  readonly shadowBox: THREE.Box3 | null;
  dispose(): void;
}

/** One mesh a material. The glow attribute lifts the emissive of a pane by the sky's light and of a furnace's mouth by its fire. */
export function buildFabric(fabric: Fabric, shadows: boolean, view: RoomScene['view'] = 'city'): BuiltFabric {
  const group = new THREE.Group();
  group.name = 'Здание';
  const byMaterial = new Map<Material, THREE.BufferGeometry[]>();
  for (const part of fabric.parts) {
    const list = byMaterial.get(part.material) ?? [];
    list.push(partGeometry(part));
    byMaterial.set(part.material, list);
  }
  /* the parametric features (a palace, its garden, the skyline): always-drawn geometry joins the parts of its material */
  const built = fabric.features?.length ? buildFeatures(fabric.features) : null;
  for (const [name, g] of built?.base ?? []) {
    const list = byMaterial.get(name) ?? [];
    list.push(asPart(g, name));
    byMaterial.set(name, list);
  }
  const uniforms = {
    uSky: { value: 1 }, uFire: { value: 0 }, uSkyTop: { value: new THREE.Color(0x9aa9b4) }, uSkyLow: { value: new THREE.Color(0xc9cdd0) },
    uViewKind: { value: VIEW_KIND[view] ?? 0 }, uInside: { value: 1 }, uTime: { value: 0 }, uHaze: { value: new THREE.Color(0x9aa9b4) },
  };
  const materials = new Map<Material, THREE.MeshStandardMaterial>(), geometries: THREE.BufferGeometry[] = [], area = new Map<Material, number>();
  const textures: THREE.Texture[] = [];
  let painted = 0, disposed = false;
  /** the material of a name, once: its plain colour until its painted surface arrives; panes see the scene's view; water runs */
  const materialOf = (name: Material): THREE.MeshStandardMaterial => {
    const have = materials.get(name);
    if (have) return have;
    const m = MATERIALS[name];
    const material = new THREE.MeshStandardMaterial({
      color: m.color, vertexColors: true, roughness: m.rough, metalness: m.metal,
      transparent: name === 'glass', opacity: name === 'glass' ? 0.9 : 1, depthWrite: name !== 'glass',
      envMapIntensity: name === 'water' ? 0.45 : m.metal > 0.5 ? 1 : name === 'foliage' || name === 'grass' ? 0.2 : 0.35,
    });
    const glows = name === 'glass' || name === 'brick' || name === 'iron' || name === 'stone';
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      /* the painted roughness rides in the albedo's alpha */
      shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n#ifdef USE_MAP\nroughnessFactor *= texture2D( map, vMapUv ).a * 1.15;\n#endif')
        .replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 sampledDiffuseColor = texture2D( map, vMapUv );\ndiffuseColor.rgb *= sampledDiffuseColor.rgb;\n#endif');
      if (glows) {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vWorldDir;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;')
          .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldDir = (modelMatrix * vec4(transformed, 1.)).xyz - cameraPosition;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSky;\nuniform float uFire;\nvarying float vGlow;\nvarying vec3 vWorldDir;\n' + (name === 'glass' ? VIEW_GLSL : ''))
          .replace('#include <emissivemap_fragment>', name === 'glass'
            /* inside: the view beyond the pane, by the sky's light; outside: the pane darkens and takes the sky's reflection */
            ? '#include <emissivemap_fragment>\nvec3 seen = viewOf(normalize(vWorldDir));\ntotalEmissiveRadiance += vGlow * uSky * mix(seen * .25, seen * 1.15, uInside);\ndiffuseColor.rgb *= mix(.35, .08, uInside);'
            : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uFire * vec3(1.,.42,.12) * 2.4;');
      } else if (name === 'water') {
        /* water: the sky in it at a grazing look, a slow ripple; where it falls (glow = metres along the fall) bands of foam run down
           with the time, and a jet is a screen-door spray — a function of the seconds only */
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;\nvarying vec3 vWorldP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\nvWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec3 uHaze;\nvarying float vGlow;\nvarying vec3 vWorldP;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            float flow = vGlow >= 1000. ? vGlow - 1000. : vGlow;
            if (vGlow >= 1000. && (fract(flow * 2.1 - uTime * 2.6) < .22 || fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < .25 + .25 * smoothstep(0., 4., flow))) discard;
            float band = vGlow > 0. ? smoothstep(.55, 1., fract(flow * 1.7 - uTime * 1.9)) * .38 + .08 : 0.;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .85, .87), band);`)
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            if (vGlow <= 0.) {
              normal = normalize(normal + .035 * vec3(sin(vWorldP.x * 2.3 + uTime * 1.1) + sin(vWorldP.z * 1.7 - uTime * .8), 0., cos(vWorldP.z * 2.9 + uTime * .9)));
              float fres = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.);
              totalEmissiveRadiance += uHaze * (.12 + .5 * fres);
            }`);
      }
    };
    material.customProgramCacheKey = () => 'room-fabric-' + name + (glows ? '-glow' : '');
    materials.set(name, material);
    return material;
  };
  const meshOf = (name: Material, geometry: THREE.BufferGeometry, label: string): THREE.Mesh => {
    geometries.push(geometry);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new THREE.Vector3());
    area.set(name, (area.get(name) ?? 0) + size.x * size.z + size.y * (size.x + size.z));
    const mesh = new THREE.Mesh(geometry, materialOf(name));
    mesh.name = label;
    mesh.castShadow = shadows && name !== 'glass' && name !== 'snow' && name !== 'water' && name !== 'grass' && name !== 'earth' && name !== 'gravel';
    mesh.receiveShadow = shadows && name !== 'glass';
    group.add(mesh);
    return mesh;
  };
  for (const [name, list] of byMaterial) {
    const geometry = mergeGeometries(list, false)!;
    list.forEach((g) => g.dispose());
    meshOf(name, geometry, name);
  }
  /* near and far detail: one mesh a material a group, shown by the eye's distance to the group's box */
  const lods: { far: number; box: THREE.Box3; near: THREE.Object3D[]; farParts: THREE.Object3D[] }[] = [];
  for (const g of built?.groups ?? []) {
    lods.push({
      far: g.far, box: g.box,
      near: [...g.near].map(([name, geo]) => meshOf(name, asPart(geo, name), `${g.name}·${name}`)),
      farParts: [...g.farParts].map(([name, geo]) => meshOf(name, asPart(geo, name), `${g.name}·${name}·far`)),
    });
  }
  /* repeats: one instanced mesh a prototype (a baluster, a yew, a vase) */
  const instanced: { mesh: THREE.InstancedMesh; far: number; box: THREE.Box3 }[] = [];
  for (const e of built?.instanced ?? []) {
    const geometry = asPart(e.geometry, e.material);
    geometries.push(geometry);
    const mesh = new THREE.InstancedMesh(geometry, materialOf(e.material), e.matrices.length);
    e.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    if (e.tones.some((t) => t !== 1)) e.tones.forEach((t, i) => mesh.setColorAt(i, new THREE.Color(t, t, t * 0.96)));
    mesh.computeBoundingSphere();
    mesh.name = e.key;
    mesh.castShadow = mesh.receiveShadow = shadows;
    group.add(mesh);
    instanced.push({ mesh, far: e.far, box: e.box });
  }
  /* the skyline: its own haze by its true distance, no fog (it stands at a proxy distance) */
  const extra: THREE.Material[] = [];
  if (built?.skyline) {
    geometries.push(built.skyline);
    const sky = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, fog: false });
    sky.onBeforeCompile = (shader) => {
      shader.uniforms.uHaze = uniforms.uHaze;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vHaze;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHaze = glow;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze;\nvarying float vHaze;')
        .replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, vHaze);');
    };
    sky.customProgramCacheKey = () => 'room-skyline';
    extra.push(sky);
    const mesh = new THREE.Mesh(built.skyline, sky);
    mesh.name = 'skyline';
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  return {
    group,
    setLight(sky, fire) { uniforms.uSky.value = sky; uniforms.uFire.value = fire; },
    setView(top, low, inside) { uniforms.uSkyTop.value.copy(top); uniforms.uSkyLow.value.copy(low); uniforms.uInside.value = inside ? 1 : 0; },
    paint(size) {
      const order = [...materials.keys()].filter((k) => TILE[k]).sort((a, b) => (area.get(b) ?? 0) - (area.get(a) ?? 0));
      for (const kind of order) {
        void requestSurface(kind, size).then((surface) => {
          const material = materials.get(kind);
          if (!surface || disposed || !material) return;
          const t = texturesOf(surface);
          textures.push(t.map, t.normalMap);
          material.map?.dispose(); material.normalMap?.dispose();
          material.map = t.map;
          material.normalMap = t.normalMap;
          const r = RELIEF[kind] ?? 0.6;
          material.normalScale.set(r, r);
          material.color.set(0xffffff);
          material.roughness = 1;
          material.needsUpdate = true;
          painted++;
        });
      }
    },
    get painted() { return painted; },
    animated: !!built?.animated,
    shadowBox: built?.shadowBox ?? null,
    update(eye, seconds, haze) {
      uniforms.uTime.value = seconds;
      uniforms.uHaze.value.copy(haze);
      for (const l of lods) {
        const near = l.box.distanceToPoint(eye) < l.far;
        l.near.forEach((m) => { m.visible = near; });
        l.farParts.forEach((m) => { m.visible = !near; });
      }
      for (const i of instanced) i.mesh.visible = i.box.distanceToPoint(eye) < i.far;
    },
    dispose() {
      disposed = true;
      group.removeFromParent();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      extra.forEach((m) => m.dispose());
      instanced.forEach((i) => i.mesh.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

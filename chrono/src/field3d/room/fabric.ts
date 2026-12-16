/* field3d/room/fabric.ts — a scene's building and ground from its data (types/sandbox.ts Fabric): every part a primitive in local
   metres; the parts of one material merged into one mesh, so a whole laboratory and its yard cost a dozen draws. The surface is the
   material's own, broken up by a deterministic grain in the vertex colour (no textures to load, nothing to fetch during a show). */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Fabric, FabricPart, Material } from '../../types/sandbox';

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
};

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
  /* the grain: lime and brick are never one flat colour; a part's lower edge darker where the ground splashes it */
  const m = MATERIALS[part.material], base = new THREE.Color(m.color), pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 1 - m.grain * grain(Math.floor(x * 3), Math.floor(y * 3), Math.floor(z * 3));
    const foot = part.material === 'snow' || part.material === 'glass' ? 1 : 0.86 + 0.14 * Math.min(1, Math.max(0, (y - part.at[1]) / 0.6));
    c.copy(base).multiplyScalar(k * foot);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const glow = new Float32Array(pos.count).fill(part.glow ?? 0);
  g.setAttribute('glow', new THREE.Float32BufferAttribute(glow, 1));
  return g;
}

export interface BuiltFabric {
  group: THREE.Group;
  /** the materials whose panes and mouths give light; set each frame from the sky and the fire */
  setLight(sky: number, fire: number): void;
  dispose(): void;
}

/** One mesh a material. The glow attribute lifts the emissive of a pane by the sky's light and of a furnace's mouth by its fire. */
export function buildFabric(fabric: Fabric, shadows: boolean): BuiltFabric {
  const group = new THREE.Group();
  group.name = 'Здание';
  const byMaterial = new Map<Material, THREE.BufferGeometry[]>();
  for (const part of fabric.parts) {
    const list = byMaterial.get(part.material) ?? [];
    list.push(partGeometry(part));
    byMaterial.set(part.material, list);
  }
  const uniforms = { uSky: { value: 1 }, uFire: { value: 0 } };
  const materials: THREE.Material[] = [], geometries: THREE.BufferGeometry[] = [];
  for (const [name, list] of byMaterial) {
    const geometry = mergeGeometries(list, false)!;
    list.forEach((g) => g.dispose());
    geometries.push(geometry);
    const m = MATERIALS[name];
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: m.rough, metalness: m.metal,
      transparent: name === 'glass', opacity: name === 'glass' ? 0.55 : 1, depthWrite: name !== 'glass',
    });
    if (name === 'glass' || name === 'brick' || name === 'iron') {
      /* glass glows by the sky (a window seen from inside), brick and iron by the fire (a furnace's mouth) */
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uSky = uniforms.uSky;
        shader.uniforms.uFire = uniforms.uFire;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSky;\nuniform float uFire;\nvarying float vGlow;')
          .replace('#include <emissivemap_fragment>', name === 'glass'
            ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uSky * vec3(.78,.86,.95);'
            : '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uFire * vec3(1.,.42,.12) * 2.4;');
      };
      material.customProgramCacheKey = () => 'room-glow-' + name;
    }
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = shadows && name !== 'glass' && name !== 'snow' && name !== 'water';
    mesh.receiveShadow = shadows && name !== 'glass';
    group.add(mesh);
  }
  return {
    group,
    setLight(sky, fire) { uniforms.uSky.value = sky; uniforms.uFire.value = fire; },
    dispose() {
      group.removeFromParent();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

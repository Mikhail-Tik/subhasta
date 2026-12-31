/**
 * Данзас, 27 января 1837 года: один человек, один отрезок в восемь секунд.
 * Идёт по мосту, слышит оклик, оборачивается, подходит и садится в сани рядом со зрителем.
 *
 * Сцена подключает его одной функцией:
 *   const danzas = await createDanzas();
 *   scene.add(danzas.group);          // оси группы: сани смотрят в +Z, снег на нуле, середина сиденья в начале осей
 *   danzas.set(t);                    // t — секунды от 0 до danzas.duration; кадр есть функция t
 *
 * Движение запечено из открытых записей базы CMU (tools/duel/danzas), тело — основа MakeHuman (CC0).
 */
import * as THREE from 'three';

export interface Danzas {
  /** Корень: поставить в оси саней. */
  readonly group: THREE.Group;
  /** Длина отрезка, секунды. */
  readonly duration: number;
  /** Где глаза зрителя в осях группы (Пушкин сидит справа). */
  readonly view: THREE.Vector3;
  /** Число треугольников вблизи. */
  readonly triangles: number;
  /** Поставить кадр секунды t. Вне отрезка держит край. */
  set(t: number): void;
  /** Середина головы в осях группы в секунду t: сцене для взгляда камеры. */
  head(t: number, out: THREE.Vector3): THREE.Vector3;
  dispose(): void;
}

interface Head {
  bones: string[];
  frames: number;
  fps: number;
  view: [number, number, number];
  seat: [number, number, number];
  pos: [number, number];
  index: [number, number];
  color: [number, number];
  skinIndex: [number, number];
  skinWeight: [number, number];
  rest: [number, number];
  quat: [number, number];
  place: [number, number];
}

const PLACE = 8 / 32767;
const QUAT = 1 / 32767;

export async function createDanzas(url: string = new URL('./danzas.dat', import.meta.url).href): Promise<Danzas> {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(`Данзас не загрузился: ${reply.status}`);
  const file = await reply.arrayBuffer();
  const sign = new TextDecoder().decode(new Uint8Array(file, 0, 4));
  if (sign !== 'DNZ1') throw new Error(`Данзас не загрузился: вместо файла пришло «${sign}»`);
  const size = new DataView(file).getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 8, size))) as Head;
  const base = 8 + size;
  const count = head.bones.length;

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(file, base + head.pos[0], head.pos[1]), 3));
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(file, base + head.index[0], head.index[1]), 1));
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(file, base + head.skinIndex[0], head.skinIndex[1]), 4));
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(file, base + head.skinWeight[0], head.skinWeight[1]), 4, true));
  geometry.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(file, base + head.color[0], head.color[1]), 3, true));
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const group = new THREE.Group();
  group.name = 'Данзас';
  const rest = new Float32Array(file, base + head.rest[0], head.rest[1]);
  const bones: THREE.Bone[] = [];
  for (let i = 0; i < count; i++) {
    const bone = new THREE.Bone();
    bone.name = head.bones[i] ?? '';
    bone.position.set(rest[i * 3] ?? 0, rest[i * 3 + 1] ?? 0, rest[i * 3 + 2] ?? 0);
    group.add(bone);
    bones.push(bone);
  }
  group.add(mesh);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton, new THREE.Matrix4());

  const quat = new Int16Array(file, base + head.quat[0], head.quat[1]);
  const place = new Int16Array(file, base + head.place[0], head.place[1]);
  const last = head.frames - 1;
  const duration = last / head.fps;
  const headBone = head.bones.indexOf('head');
  const a = new THREE.Quaternion();
  const b = new THREE.Quaternion();

  const span = (t: number): [number, number, number] => {
    const f = Math.min(Math.max(t, 0), duration) * head.fps;
    const i = Math.min(Math.floor(f), last);
    return [i, Math.min(i + 1, last), f - i];
  };

  return {
    group,
    duration,
    view: new THREE.Vector3(...head.view),
    triangles: head.index[1] / 3,
    set(t) {
      const [i, j, u] = span(t);
      for (let k = 0; k < count; k++) {
        const bone = bones[k];
        if (!bone) continue;
        const p = (i * count + k) * 3;
        const q = (j * count + k) * 3;
        bone.position.set(
          ((place[p] ?? 0) * (1 - u) + (place[q] ?? 0) * u) * PLACE,
          ((place[p + 1] ?? 0) * (1 - u) + (place[q + 1] ?? 0) * u) * PLACE,
          ((place[p + 2] ?? 0) * (1 - u) + (place[q + 2] ?? 0) * u) * PLACE,
        );
        const m = (i * count + k) * 4;
        const n = (j * count + k) * 4;
        a.set((quat[m] ?? 0) * QUAT, (quat[m + 1] ?? 0) * QUAT, (quat[m + 2] ?? 0) * QUAT, (quat[m + 3] ?? 32767) * QUAT);
        b.set((quat[n] ?? 0) * QUAT, (quat[n + 1] ?? 0) * QUAT, (quat[n + 2] ?? 0) * QUAT, (quat[n + 3] ?? 32767) * QUAT);
        bone.quaternion.copy(a).slerp(b, u).normalize();
      }
    },
    head(t, out) {
      const [i, j, u] = span(t);
      const p = (i * count + headBone) * 3;
      const q = (j * count + headBone) * 3;
      return out.set(
        ((place[p] ?? 0) * (1 - u) + (place[q] ?? 0) * u) * PLACE,
        ((place[p + 1] ?? 0) * (1 - u) + (place[q + 1] ?? 0) * u) * PLACE + 0.09,
        ((place[p + 2] ?? 0) * (1 - u) + (place[q + 2] ?? 0) * u) * PLACE,
      );
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      skeleton.dispose();
    },
  };
}

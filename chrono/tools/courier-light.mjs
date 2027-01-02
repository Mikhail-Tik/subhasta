/* Лёгкие треугольники для телефона: те же вершины, меньше граней. Зовёт tools/courier-pack.py: имя .glb → JSON { сетка: [индексы…] }.
   Упрощение из самой three (examples/jsm/libs/meshopt_simplifier), новых пакетов нет. Предел ошибки в метрах. */
import { readFileSync } from 'node:fs';
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js';
const [file, share, error] = [process.argv[2], +process.argv[3], +process.argv[4]];
await S.ready;
const d = readFileSync(file), size = d.readUInt32LE(12), j = JSON.parse(d.subarray(20, 20 + size)), start = 28 + size;
const take = (i, T, n) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], at = start + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  return new T(d.buffer.slice(d.byteOffset + at, d.byteOffset + at + a.count * n * T.BYTES_PER_ELEMENT)); };
const out = {};
for (const m of j.meshes) for (const p of m.primitives) {
  const at = take(p.attributes.POSITION, Float32Array, 3), normal = take(p.attributes.NORMAL, Float32Array, 3);
  const index = Uint32Array.from(take(p.indices, j.accessors[p.indices].componentType === 5125 ? Uint32Array : Uint16Array, 1));
  /* лицо и кисти держат мелкие складки: им вдвое строже */
  const fine = /Face|Hands/.test(m.name) ? .5 : 1;
  const [light] = S.simplifyWithAttributes(index, at, 3, normal, 3, [.0012, .0012, .0012], null, Math.floor(index.length * share / 3) * 3, error * fine, ['ErrorAbsolute']);
  out[m.name] = [...light];
  console.error(m.name, index.length / 3, '→', light.length / 3);
}
process.stdout.write(JSON.stringify(out));

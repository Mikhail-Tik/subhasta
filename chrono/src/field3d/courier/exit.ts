/** One stationary exposure, ?doroga=cycles#courier. The old ride stays at #courier.
 * Blender coordinates, metres, Z up. The five projections share the same lens.
 * No render loop. The portrait gate opens upwards instead of stretching the scene.
 */
import * as T from 'three';
import eye from './exit/exit.json';

const assets = import.meta.glob<string>('./exit/*.{bin,webp}', {
  eager: true, query: '?url&no-inline', import: 'default',
});
const [W, H] = eye.size, gate = H / W, half = Math.tan(eye.angle / 2);
const centre = gate / 2 - eye.shift;
const near = .025, far = 550;
type Screen = 'sky' | 'road' | 'wood' | 'train' | 'bay';
type Relief = Exclude<Screen, 'sky' | 'road'>;

function lens(cam: T.PerspectiveCamera, a: number) {
  const height = Math.min(gate, 1 / a), width = a * height;
  const left = T.MathUtils.clamp(.495 - width / 2, 0, 1 - width);
  const up = Math.max(0, centre * 2 - height) * .35;
  const k = 2 * near * half;
  cam.projectionMatrix.makePerspective((left - .5) * k, (left + width - .5) * k,
    (up + height - centre) * k, (up - centre) * k, near, far);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
}

function grid(nx: number, ny: number, pos: Float32Array, active?: Uint16Array) {
  const faces: number[] = [];
  for (let y = 1; y < ny; y++) for (let x = 1; x < nx; x++) {
    const k = y * nx + x;
    if (active && !(active[k] && active[k - 1] && active[k - nx] && active[k - nx - 1])) continue;
    faces.push(k - nx - 1, k - nx, k, k, k - 1, k - nx - 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setIndex(faces);
  return g;
}

function road(data: ArrayBuffer) {
  const { x, y } = eye.road;
  const heights = new Int16Array(data);
  const pos = new Float32Array(heights.length * 3);
  for (let i = 0; i < heights.length; i++) {
    pos[i * 3] = x[i % x.length];
    pos[i * 3 + 1] = y[Math.floor(i / x.length)];
    pos[i * 3 + 2] = heights[i] / 2000;
  }
  return grid(x.length, y.length, pos);
}

// Unproject the visible surfaces, keeping the original distances. Leave gaps in
// the geometry wherever the object was absent in the Cycles object-index pass.
function relief(which: Relief, data: ArrayBuffer, world: T.Matrix4) {
  const { rect, nx, ny, step, units } = eye[which];
  const depth = new Uint16Array(data);
  const pos = new Float32Array(depth.length * 3), p = new T.Vector3();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const index = j * nx + i, z = depth[index] / units;
    const x = Math.min(rect[2], rect[0] + step * i) / W;
    const y = (H - Math.min(rect[3], rect[1] + step * j)) / W;
    p.set(2 * half * z * (x - .5), 2 * half * z * (y - centre), -z);
    p.applyMatrix4(world).toArray(pos, 3 * index);
  }
  return grid(nx, ny, pos, depth);
}

function light(which: Screen, map: T.Texture, projection: T.Matrix4) {
  const [l, t, r, b] = eye[which].rect;
  const box = new T.Vector4(l / W, 1 - b / H, (r - l) / W, (b - t) / H);
  // The light plates already include the exact AgX view transform.
  return new T.ShaderMaterial({
    side: T.DoubleSide, depthWrite: which !== 'sky',
    uniforms: { map: { value: map }, box: { value: box }, exposure: { value: projection } },
    vertexShader: `
      uniform mat4 exposure;
      varying vec4 source;
      void main(){
        vec4 p = modelMatrix * vec4(position,1.);
        source = exposure * p;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform vec4 box;
      varying vec4 source;
      void main(){
        vec2 uv = (source.xy / source.w * .5 + .5 - box.xy) / box.zw;
        if (any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.)))) discard;
        vec4 c = texture2D(map,uv);
        if (c.a < .45) discard;
        gl_FragColor = vec4(c.rgb,1.);
      }`,
  });
}

function grove(grass: boolean, colour: T.Texture, normals: T.Texture) {
  const rows = grass ? eye.tufts : eye.birches;
  const count = grass ? 4 : 3, width = grass ? .64 : 10.72, height = grass ? .64 : 13.4;
  const pos: number[] = [], uv: number[] = [], faces: number[] = [];
  for (const [x, y, z, scale, tile] of rows) {
    const k = pos.length / 3;
    for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      pos.push(x + (dx - .5) * scale * width, y, z + (dy - (grass ? .09 : .05)) * scale * height);
      uv.push((tile % count + dx) / count, 1 - (Math.floor(tile / count) + 1 - dy) / 2);
    }
    faces.push(k, k + 1, k + 2, k + 2, k + 3, k);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(faces);
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    defines: grass ? { GRASS: 1 } : {},
    uniforms: { map: { value: colour }, normals: { value: normals }, sun: { value: new T.Vector3().fromArray(eye.sun) } },
    vertexShader: `
      varying vec2 atlas;
      varying float dist;
      void main(){
        atlas = uv;
        vec4 p = modelViewMatrix * vec4(position,1.);
        dist = -p.z;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec2 atlas;
      varying float dist;
      uniform sampler2D map, normals;
      uniform vec3 sun;
      void main(){
        vec4 c = texture2D(map,atlas);
        #ifdef GRASS
          if(c.a < .13) discard;
          vec3 n = normalize(texture2D(normals,atlas).rgb * 2. - 1.);
          float rim = abs(dot(n, vec3(sun.x, sun.z, -sun.y)));
          vec3 rgb = c.rgb * vec3(.60,.48,.37) + vec3(.117,.057,.016)*rim;
          float alpha = c.a * .80;
        #else
          if(c.a < .13) discard;
          vec3 rgb = c.rgb * vec3(.76,.633,.47);
          rgb = mix(rgb,vec3(.838,.696,.592),smoothstep(6.,65.,dist)*.88);
          float alpha = c.a * mix(.61,.38,smoothstep(22.,50.,dist));
        #endif
        gl_FragColor = vec4(rgb,alpha);
      }`,
  });
  return new T.Mesh(g,m);
}

export async function startExit(host: HTMLElement) {
  const life = new AbortController(), { signal } = life;
  const frame = window.frameElement;
  frame?.addEventListener('release', () => life.abort(), { once: true });
  const bytes = new Map<string, ArrayBuffer>(), plates = new Map<string, T.Texture>();
  let size = 0;
  await Promise.all(Object.entries(assets).map(async ([path, url]) => {
    const res = await fetch(url, { signal });
    if (!res.ok) throw Error('Не загрузился материал дороги ' + path);
    const name = path.split('/').pop()!.split('.')[0];
    const buffer = await res.arrayBuffer();
    size += buffer.byteLength;
    if (path.endsWith('.bin')) {
      const view = new Uint8Array(buffer);
      const gz = view[0] === 31 && view[1] === 139;
      const plain = gz ? await new Response(new Blob([buffer]).stream()
        .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buffer;
      bytes.set(name, plain);
      return;
    }
    const source = await createImageBitmap(new Blob([buffer], { type: 'image/webp' }), {
      imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none',
    });
    if (signal.aborted) { source.close(); return; }
    const tex = new T.Texture(source as unknown as HTMLImageElement);
    tex.flipY = false;
    tex.needsUpdate = true;
    plates.set(name, tex);
  }));
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({ alpha: false, antialias: false, preserveDrawingBuffer: true });
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;position:fixed;inset:0;width:100%;height:100%';
  canvas.setAttribute('aria-label', 'Гонец. Выезд из лагеря, вид из седла. Неподвижная реконструкция.');
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(46, W/H, near, far);
  camera.up.set(0, 0, 1);
  camera.position.fromArray(eye.position);
  camera.lookAt(camera.position.clone().add(new T.Vector3().fromArray(eye.direction)));
  camera.updateMatrixWorld();
  lens(camera, W/H);
  const projection = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const sky = new T.PlaneGeometry(2 * half * 380, 2 * half * 380 * gate);
  sky.translate(0, eye.shift * 2 * half * 380, -380).applyMatrix4(camera.matrixWorld);
  const layers = ['sky','road','wood','train','bay'] as const;
  for (const name of layers) {
    const geo = name === 'sky' ? sky : name === 'road' ? road(bytes.get(name)!)
      : relief(name, bytes.get(name)!, camera.matrixWorld);
    const mesh = new T.Mesh(geo, light(name, plates.get(name)!, projection));
    mesh.name = name;
    mesh.renderOrder = layers.indexOf(name);
    scene.add(mesh);
  }
  const grass = grove(true, plates.get('verge')!, plates.get('verge-n')!);
  const trees = grove(false, plates.get('birch')!, plates.get('verge-n')!);
  grass.name='verge'; trees.name='birches';
  grass.renderOrder=trees.renderOrder=6;
  scene.add(grass, trees);
  const draw = () => {
    const a = innerWidth / Math.max(1, innerHeight);
    lens(camera, a);
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(3e6 / (innerWidth * innerHeight)));
    renderer.setSize(Math.max(1, Math.round(innerWidth * ratio)), Math.max(1, Math.round(innerHeight * ratio)), false);
    renderer.render(scene, camera);
    canvas.dataset.triangles = String(renderer.info.render.triangles);
  };
  canvas.dataset.bytes = String(size);
  host.append(canvas);
  draw();
  host.dataset.ready = 'true';
  addEventListener('resize', draw, { signal });
  canvas.addEventListener('webglcontextrestored', draw, { signal });
  signal.addEventListener('abort', () => {
    for (const item of scene.children) if (item instanceof T.Mesh) {
      item.geometry.dispose();
      item.material.dispose();
    }
    for (const tex of plates.values()) { tex.dispose(); if (tex.image instanceof ImageBitmap) tex.image.close(); }
    renderer.dispose();
    renderer.forceContextLoss();
  }, { once: true });
  window.__chrono = { firstFrame: true, stage: { renderer, scene, camera } };
  frame?.dispatchEvent(new Event('ready'));
}

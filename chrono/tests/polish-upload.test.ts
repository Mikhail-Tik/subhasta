import * as THREE from 'three';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

async function world() {
  const close = vi.fn(), render = vi.fn();
  const decode = vi.fn(async () => ({ close }));
  vi.stubGlobal('createImageBitmap', decode);
  vi.stubGlobal('fetch', async () => new Response('relief'));
  const { Earth } = await import('../src/globe/earth');
  const renderer = {
    render, getRenderTarget: () => null, setRenderTarget: () => {},
    getDrawingBufferSize: (v: THREE.Vector2) => v.set(1920, 1080),
    capabilities: { maxTextureSize: 8192, getMaxAnisotropy: () => 4 },
  } as unknown as THREE.WebGLRenderer;
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.01, 100);
  camera.position.z = 2.6;
  camera.updateMatrixWorld();
  const earth = new Earth();
  await earth.build(renderer, '/', null, false, () => {});
  const frame = (distance = 11000) => earth.update(camera, distance);
  const decoded = () => new Promise<void>(done => setTimeout(done, 0));
  close.mockClear(); render.mockClear(); decode.mockClear();
  return { earth, frame, decoded, render, close, decode };
}

it('tiles completing over a field wait for the next globe frame and all visible detail returns', async () => {
  const { earth, frame, decoded, render, close, decode } = await world();
  try {
    frame();
    await decoded();
    expect(decode).toHaveBeenCalledTimes(4);
    expect(render).not.toHaveBeenCalled();
    expect(earth.pending && earth.refining).toBe(true);
    for (let i = 0; i < 32 && earth.pending; i++) {
      const n = render.mock.calls.length;
      frame();
      expect(render.mock.calls.length - n).toBeLessThanOrEqual(4);
      await decoded();
    }
    expect(earth.pending).toBe(false);
    expect(render.mock.calls.length).toBeGreaterThan(4);
    expect(render.mock.calls.length).toBe(decode.mock.calls.length);
    expect(close.mock.calls.length).toBe(decode.mock.calls.length);
  } finally { earth.dispose(); }
});

it('the return camera can reject stale tiles without uploading them', async () => {
  const { earth, frame, decoded, render, close, decode } = await world();
  frame();
  await decoded();
  frame(30000);
  expect(render).not.toHaveBeenCalled();
  expect(close).toHaveBeenCalledTimes(4);
  frame();
  earth.dispose();
  await decoded();
  expect(decode).toHaveBeenCalledTimes(8);
  expect(close).toHaveBeenCalledTimes(8);
  expect(render).not.toHaveBeenCalled();
});

it('preallocates the first full-size scene, glow and optional ray targets without changing the canvas', async () => {
  const { Post } = await import('../src/field3d/post');
  const post = new Post(), sizes: number[][] = [];
  const renderer = {
    initRenderTarget(t: THREE.WebGLRenderTarget) { sizes.push([t.width, t.height]); },
  } as unknown as THREE.WebGLRenderer;
  try {
    post.reserve(renderer, 1920, 1080);
    expect(sizes).toEqual([[1920, 1080], [480, 270], [480, 270]]);
    sizes.length = 0;
    post.raysOn = true;
    post.scale = 0.75;
    post.reserve(renderer, 1280, 800);
    expect(sizes).toEqual([[960, 600], [240, 150], [240, 150], [240, 150]]);
  } finally { post.dispose(); }
});

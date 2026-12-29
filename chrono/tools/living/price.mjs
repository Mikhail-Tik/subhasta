/* node tools/living/price.mjs — what one man costs: triangles, draw calls, and the milliseconds of his movement and of a picture of him; the living body
   by its three views beside the body of before. (On a machine with no graphics card the picture is drawn by the processor: compare, do not add up.) */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const rows = [['before', 'who=old'], ['near', 'who=ivan&lod=0'], ['middle', 'who=ivan&lod=1'], ['far', 'who=ivan&lod=2']];
for (const [name, q] of rows) {
  const p = await b.newPage({ viewport: { width: 640, height: 720 } }); await p.goto(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/living/trial.html?${q}&view=full&labels=0`); await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 90000 });
  console.log(name, JSON.stringify(await p.evaluate(() => {
    const { seats, renderer, frame } = window, s = seats[0], med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)], move = [], pic = []; for (let k = 0; k < 20; k++) s.draw(k * 0.1);
    for (let k = 0; k < 300; k++) { const a = performance.now(); for (let j = 0; j < 4; j++) s.draw(0.5 + ((k * 4 + j) % 420) / 30); move.push((performance.now() - a) / 4); }
    renderer.info.autoReset = true; const gl = renderer.getContext(), px = new Uint8Array(4); for (let k = 0; k < 24; k++) { const a = performance.now(); frame(1 + k * 0.5); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); pic.push(performance.now() - a); }
    const tri = s.person ? s.person.man.triangles + s.cap.mesh.geometry.index.count / 3 : (() => { let n = 0; s.root?.traverse((o) => { if (o.isMesh && o.visible) n += ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.count ?? 1); }); return n; })();
    const parts = s.person ? s.person.man.meshes.filter((m) => m.visible).map((m) => Math.round(Math.min(m.geometry.index?.count ?? 0, m.geometry.drawRange.count) / 3)) : [];
    return { triangles: Math.round(tri), meshes: parts.length + 1, moveMs: +med(move).toFixed(3), pictureMs: +med(pic).toFixed(1), parts };
  }))); await p.close();
}
await b.close();

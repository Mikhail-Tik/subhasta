/* Smoothness of a lesson (U-16): every ready route of every cartridge walked stop by stop, as the teacher's «Дальше» does it —
   `node tools/smooth.mjs --lesson [--size 1920x1080 | --phone] [--out now.json] [--against before.json]
                                    [--lesson-only <route id,…>] [--lesson-shots <dir>] [--lesson-notes <file>]`.

   Each step from one stop to the next is a path of tools/smooth.mjs, timed from the press until the stop has come in full (the
   band's data-ready: its place, the world as the teacher wants it, the recorded view and thing) and the camera has had time to
   settle. Beside the frames, the view is read ten times a second: where it moves more in one tenth of a second than a person
   walks, flies a plan or the globe turns in a whole second, inside one and the same place, that is a cut the class would see
   as a jerk — the notes name the step, the place and how far. A change of place (the globe to a ground, a ground to a scene)
   is not counted: it is a load, and the page covers it. With --lesson-shots, a picture of each stop as it has come in. */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** The ready routes as the source has them: id and cartridge, in the order of the files. */
export function readyRoutes() {
  const out = [];
  for (const f of ['war-1812.ts', 'revolution-1917.ts']) {
    const src = readFileSync(join(here, '..', 'src', 'lesson', 'routes', f), 'utf8');
    for (const m of src.matchAll(/format: 1, id: '([^']+)', era: '([^']+)'/g)) out.push({ id: m[1], era: m[2] });
  }
  return out;
}

/** How far a view moved between two readings, in the place's own units: metres on a ground or in a scene, kilometres on the globe. */
function moved(a, b) {
  if (!a || !b || a.on !== b.on) return null;
  const v = a.view, w = b.view;
  if (a.on === 'globe') {
    const R = 6371, rad = Math.PI / 180;
    const d = 2 * R * Math.asin(Math.sqrt(Math.sin(((w.lat - v.lat) * rad) / 2) ** 2 + Math.cos(v.lat * rad) * Math.cos(w.lat * rad) * Math.sin(((w.lng - v.lng) * rad) / 2) ** 2));
    return { far: d, unit: 'km', zoom: Math.abs(Math.log((w.km || 1) / (v.km || 1))) };
  }
  const pos = (s) => [s.x ?? 0, s.y ?? 0, s.z ?? 0];
  const zoom = v.mode === 'orbit' && w.mode === 'orbit' ? Math.abs(Math.log((w.dist || 1) / (v.dist || 1))) : 0;
  return { far: Math.hypot(...pos(v).map((x, i) => x - pos(w)[i])), unit: 'm', zoom };
}

export async function lessonPaths({ page, path, settle, url, phone, arg }) {
  const only = (arg('--lesson-only', '') || '').split(',').filter(Boolean);
  const shots = arg('--lesson-shots', ''), notesFile = arg('--lesson-notes', '');
  if (shots) mkdirSync(shots, { recursive: true });
  const notes = [];
  const routes = readyRoutes().filter((r) => !only.length || only.includes(r.id));
  /* the stop in full, and a scene's eye done with its way in from the sky (a machine with no graphics card draws it frame by frame) */
  const ready = (timeout) => page.waitForFunction(() => document.querySelector('.cg-ls')?.dataset.ready === '1' && !window.__chrono.lesson.arriving(), null, { timeout, polling: 250 });
  const stopNo = () => page.evaluate(() => Number(document.querySelector('.cg-ls')?.dataset.stop ?? -1));
  /* the view read ten times a second, with the place it is in */
  const trace = {
    start: () => page.evaluate(() => {
      const c = window.__chrono, log = (window.__lessonTrace = []);
      const read = () => { let v = null; try { v = c.lesson.view(); } catch { /* none */ } log.push([performance.now(), c.lesson.placeKey(), v]); };
      read(); window.__lessonTraceId = setInterval(read, 100);
    }),
    stop: () => page.evaluate(() => { clearInterval(window.__lessonTraceId); return window.__lessonTrace; }),
  };
  /* a cut: in one place, the view jumping farther in one change than any of the page's flights moves in one frame — 3 m for an
     eye in a scene or a walker, 300 m for the eye over a plan, 1 500 km for the globe's camera, or its height tenfold — with
     the view still before and after it. A flight moves on over several frames (here, with no graphics card, a frame can take
     a second, so a flight of a few seconds is a few long steps); a cut is one step from rest to rest. */
  const cuts = (log) => {
    const steps = [];
    for (let i = 1; i < log.length; i++) {
      const [, k0, v0] = log[i - 1], [t1, k1, v1] = log[i];
      if (!k0 || k0 !== k1) { steps.push(null); continue; }
      const m = moved(v0, v1);
      if (!m || (m.far < 0.01 && m.zoom < 0.001)) continue;   // the same frame read twice
      const limit = m.unit === 'km' ? 1500 : v1.view.mode === 'orbit' ? 300 : 3;
      steps.push({ place: k1, far: m.far, zoom: m.zoom, unit: m.unit, big: m.far > limit || m.zoom > Math.log(10), at: Math.round((t1 - log[0][0]) / 100) / 10 });
    }
    const out = [];
    steps.forEach((s, i) => {
      if (!s?.big) return;
      const before = steps[i - 1], after = steps[i + 1];
      const still = (x) => !x || x.place !== s.place || (x.far < s.far * 0.15 && x.zoom < Math.max(0.1, s.zoom * 0.15));
      if (still(before) && still(after)) out.push({ place: s.place, far: Math.round(s.far * 10) / 10, unit: s.unit, at: s.at });
    });
    return out;
  };
  const picture = async (id, i) => { if (shots) await page.screenshot({ path: join(shots, `${id}-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 55 }); };
  for (const r of routes) {
    const address = `${url}${r.era === 'war-1812' ? '' : `?era=${r.era}`}#lesson-${r.id}`;
    let n = 0;
    await path(`lesson ${r.id}: opened`, async () => {
      await page.goto(address, { waitUntil: 'load' });
      /* this route's own band (a link opened over another lesson replaces it), and its length from its own counter */
      await page.waitForFunction((id) => document.querySelector('.cg-ls')?.dataset.route === id, r.id, { timeout: 120000 });
      n = await page.evaluate(() => Number(/из (\d+)/.exec(document.querySelector('.cg-ls-kick')?.textContent ?? '')?.[1] ?? 0));
      await settle(1500); await ready(420000); await settle(2500);
    });
    await picture(r.id, 0);
    for (let i = 1; i < n; i++) {
      const name = `lesson ${r.id}: ${i}→${i + 1}`;
      let came = 0, log = [];
      await path(name, async () => {
        await trace.start();
        const t0 = Date.now();
        /* the teacher's «Дальше» on the band (on a phone, the pupil's tap); the clicker's PageDown does the same act */
        const pressed = await page.evaluate(() => { const b = document.querySelector('.cg-ls button[title^="Следующая остановка"]'); if (!b || b.disabled) return false; b.click(); return true; });
        if (!pressed) throw new Error('no «Дальше» to press');
        await settle(1500);
        await ready(420000).catch(() => { throw new Error(`stop ${i + 1} did not come in seven minutes`); });
        came = Math.round((Date.now() - t0) / 100) / 10;
        await settle(2500);
        log = await trace.stop();
      });
      if (!log.length) log = await trace.stop().catch(() => []);
      const at = await stopNo();
      const end = log.at(-1) ?? [];
      const note = { route: r.id, step: `${i}→${i + 1}`, came, place: end[1] ?? '', view: end[2] ?? null, cuts: cuts(log), wrong: at !== i ? `the band shows stop ${at + 1}` : '' };
      notes.push(note);
      console.log(`${''.padEnd(34)}  came in ${came} s at ${note.place}${note.cuts.length ? `; CUT ${note.cuts.map((c) => `${c.far} ${c.unit} at +${c.at} s in ${c.place}`).join(', ')}` : ''}${note.wrong ? `; ${note.wrong}` : ''}`);
      await picture(r.id, i);
    }
  }
  if (notesFile) writeFileSync(notesFile, JSON.stringify({ phone, notes }, null, 1));
  const bad = notes.filter((x) => x.cuts.length || x.wrong);
  console.log(`\nlesson: ${notes.length} steps in ${routes.length} routes; ${bad.length} with a cut or a wrong stop`);
}

/* main.ts — the page: one era, one clock, one loop.

   Each turn of the loop asks the clock for the frame of this moment and hands it to the stage (the picture), the titles and the
   timeline. When nothing moves — the film is paused, no hand is on the globe — the page stops drawing and the device rests. */
import './ui/styles/fonts.css';
import './ui/styles/film.css';
import { Clock } from './core/clock';
import { loadEra } from './core/load';
import { era1812 } from './data/eras/1812';
import rivers from './data/geo/rivers.json';
import { Stage } from './globe/stage';
import { Shell } from './ui/shell';
import { Sources } from './ui/sources';
import { Timeline } from './ui/timeline';

declare global { interface Window { __CHRONO_TEX?: string; __chrono?: unknown } }

function start(): void {
  const host = document.getElementById('chrono');
  if (!host) return;
  const ix = loadEra(era1812);
  const shell = new Shell(host, ix);

  /* a link may name a chapter: …#borodino */
  const named = ix.chapters.find((c) => `#${c.id}` === location.hash);
  const clock = new Clock(ix, named ? named.timelineStart : 0);

  let stage: Stage;
  try {
    stage = new Stage(shell.canvas, ix, { textures: window.__CHRONO_TEX ?? 'tex/', rivers, labels: shell.labels });
  } catch (e) {
    console.error(e);
    shell.fail('Браузер не дал трёхмерную графику (WebGL). Откройте страницу в другом браузере или включите аппаратное ускорение.');
    return;
  }

  let dirty = true;
  const touched = (): void => { shell.touched(); dirty = true; };
  const sources = new Sources(shell.element, ix);
  shell.sourcesButton.addEventListener('click', () => sources.toggle(undefined, shell.sourcesButton));
  const timeline = new Timeline(shell.timeline, ix, {
    scrub: (t) => { stage.release(); clock.scrubTo(t); },
    fly: (t) => { stage.release(); clock.flyTo(t); },
    step: (dir) => { stage.release(); clock.step(dir); },
    toggle: () => { stage.release(); clock.toggle(); },
    touched,
  });
  shell.canvas.addEventListener('pointerdown', touched);
  shell.canvas.addEventListener('wheel', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { stage.resize(); dirty = true; });
  shell.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shell.fail('Графика была сброшена системой. Обновите страницу.'); });

  let chapter = -1, last = performance.now();
  const tick = (now: number): void => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!stage.ready) return;
    if (!dirty && !clock.busy && !stage.handActive) return;
    dirty = false;
    const frame = clock.update(dt);
    shell.update(frame);
    timeline.update(frame, clock.playing);
    stage.draw(frame, dt, shell.keep());
    if (frame.chapterIndex !== chapter) {
      chapter = frame.chapterIndex;
      try { history.replaceState(null, '', `#${ix.chapters[chapter]!.id}`); } catch { /* a page that may not touch its address still plays */ }
    }
  };

  stage.load((done) => shell.progress(done)).then(() => {
    shell.update(clock.frame);
    timeline.update(clock.frame, false);
    shell.ready();
    dirty = true;
  }).catch((e: unknown) => {
    console.error(e);
    shell.fail('Рельеф не загрузился. Проверьте соединение и обновите страницу.');
  });
  void document.fonts.ready.then(() => { stage.measureLabels(); dirty = true; });
  requestAnimationFrame(tick);

  /* for the measuring tools and for a curious console */
  window.__chrono = { ix, clock, stage, seek: (t: number): void => { clock.scrubTo(t); for (let i = 0; i < 200; i++) clock.update(0.05); dirty = true; } };
}

start();

/* То, что приёмка ставит на страницу до её собственного кода. Работает внутри браузера.
   Время страницы можно остановить и вести шагами: сцена проживает занятие ровно по 1/60 с, как бы медленно ни рисовал процессор.
   Рисование можно выключить (сцена считает, картинка нет) — так занятие проходит за минуты, и о каждом кадре известны взгляд камеры,
   треугольники и вызовы. */
export function pagePart({ ready }) {
  if (window.top !== window) return;
  const R = { raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), now: performance.now.bind(performance), date: Date.now.bind(Date) };
  const zero = R.date() - R.now(), raf = new Map(), timers = new Map();
  let ids = 1, step = false, at = 0, mute = false, looks = new Map(), calls = 0, triangles = 0, turned = 0;
  const now = () => (step ? at : R.now());
  const konec = [], cuts = [], clears = new Set(), programs = new Set();
  let seed = 1812;
  Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = now; Date.now = () => zero + now();
  /* место открыто: дальше время идёт только шагами */
  const opened = () => { if (step) return true; if (!window.__urok.wait || !(window.__chrono?.stage || document.querySelector(ready))) return false; at = Math.ceil(R.now() / 100) * 100; window.__urok.readyAt = at; step = true; seed = 1812; return true; };
  window.requestAnimationFrame = (cb) => { const id = ids++; raf.set(id, cb); if (!step) R.raf((t) => { if (opened()) return; const f = raf.get(id); raf.delete(id); f?.(t); }); return id; };
  window.cancelAnimationFrame = (id) => { raf.delete(id); };
  const later = (cb, ms, args, every) => {
    const id = ids++, o = { cb: typeof cb === 'function' ? cb : () => {}, args, every, due: now() + (Number(ms) || 0) };
    timers.set(id, o);
    const arm = () => R.st(() => { if (step || !timers.has(id)) return; if (every === undefined) timers.delete(id); else { o.due = now() + every; arm(); } o.cb(...args); }, Math.max(0, o.due - now()));
    if (!step) arm();
    return id;
  };
  window.setTimeout = (cb, ms, ...a) => later(cb, ms, a); window.setInterval = (cb, ms, ...a) => later(cb, ms, a, Math.max(4, Number(ms) || 0));
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };

  /* конец занятия и объявленные склейки: на каком бы узле их ни послали */
  const send = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function (e) {
    if (e.type === 'urok-konec') { let d = null; try { d = JSON.parse(JSON.stringify(e.detail ?? null)); } catch { /* не запись */ } konec.push({ at: now(), d }); }
    if (e.type === 'urok-skleyka') cuts.push({ at: now(), what: String(e.detail ?? '') });
    return send.call(this, e);
  };

  /* видеокарта: что нарисовано и чьими глазами */
  const G = window.WebGL2RenderingContext?.prototype;
  if (G) {
    const name = new WeakMap(), own = new WeakMap(); let current = null;
    const wrap = (m, f) => { const was = G[m]; G[m] = function (...a) { return f.call(this, was, a); }; };
    wrap('getUniformLocation', function (was, a) { const l = was.apply(this, a); if (l) name.set(l, a[1]); return l; });
    wrap('useProgram', function (was, a) { current = a[0]; return was.apply(this, a); });
    wrap('uniformMatrix4fv', function (was, a) {
      const n = name.get(a[0]);
      if (current && (n === 'viewMatrix' || n === 'projectionMatrix')) { const o = own.get(current) ?? {}; o[n] = Array.from(a[2]).slice(0, 16); o.key = undefined; own.set(current, o); }
      return was.apply(this, a);
    });
    wrap('clearColor', function (was, a) { if (a[3] !== 0) clears.add(a.slice(0, 3).map((x) => Math.round(255 * x)).join()); return was.apply(this, a); });
    wrap('linkProgram', function (was, a) { programs.add({ gl: this, p: a[0] }); return was.apply(this, a); });
    wrap('deleteProgram', function (was, a) { for (const x of programs) if (x.p === a[0]) programs.delete(x); return was.apply(this, a); });
    const drawn = (mode, count, copies) => {
      calls++; const t = mode === 4 ? count / 3 * copies : mode === 5 || mode === 6 ? Math.max(0, count - 2) * copies : 0; triangles += t;
      const o = current && own.get(current);
      if (o?.viewMatrix && o.projectionMatrix?.[11] === -1) { o.key ??= o.viewMatrix.concat(o.projectionMatrix).map((x) => x.toFixed(5)).join(); const l = looks.get(o.key) ?? { n: 0, view: o.viewMatrix, proj: o.projectionMatrix }; l.n++; looks.set(o.key, l); }
      return !mute;
    };
    wrap('drawElements', function (was, a) { if (drawn(a[0], a[1], 1)) was.apply(this, a); });
    wrap('drawArrays', function (was, a) { if (drawn(a[0], a[2], 1)) was.apply(this, a); });
    wrap('drawElementsInstanced', function (was, a) { if (drawn(a[0], a[1], a[4])) was.apply(this, a); });
    wrap('drawArraysInstanced', function (was, a) { if (drawn(a[0], a[2], a[3])) was.apply(this, a); });
    /* без рисования холст не трогается вовсе: иначе очистка без рисунка показала бы чёрный кадр, которого у сцены нет */
    for (const m of ['clear', 'blitFramebuffer', 'clearBufferfv']) wrap(m, function (was, a) { if (!mute) was.apply(this, a); });
    /* пока время идёт шагами, картинка всегда «уже готова»: сцена не ждёт видеокарту, которой нет */
    wrap('getSyncParameter', function (was, a) { return step ? 0x9119 : was.apply(this, a); });
    wrap('clientWaitSync', function (was, a) { return step ? 0x911A : was.apply(this, a); });
  }
  /* смена большого куска разметки: страница, лист, другой вид */
  addEventListener('DOMContentLoaded', () => new MutationObserver((list) => {
    if (!step) return;
    for (const m of list) for (const n of m.type === 'childList' ? [...m.addedNodes] : [m.target]) {
      if (!(n instanceof Element)) continue;
      if (m.type === 'attributes' && m.attributeName !== 'hidden' && !m.attributeName.startsWith('data-') && m.attributeName !== 'class') continue;
      if (m.type === 'attributes' && m.oldValue === n.getAttribute(m.attributeName)) continue;
      const r = n.getBoundingClientRect();
      if (m.attributeName === 'hidden' ? n.hidden || r.width * r.height > .3 * innerWidth * innerHeight : r.width * r.height > .3 * innerWidth * innerHeight) { turned++; return; }
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: true }));

  const once = (dt) => {
    at += dt;
    for (const [id, o] of [...timers].sort((a, b) => a[1].due - b[1].due)) if (o.due <= at && timers.has(id)) { if (o.every === undefined) timers.delete(id); else o.due = Math.max(o.due + o.every, at - 1000); try { o.cb(...o.args); } catch (e) { console.error(e); } }
    const due = [...raf.values()]; raf.clear();
    for (const f of due) try { f(at); } catch (e) { console.error(e); }
    for (const a of document.getAnimations()) {
      if (a.playState !== 'running' && !a.__led) continue;
      if (!a.__led) { a.pause(); a.__led = true; }
      const end = a.effect?.getComputedTiming().endTime ?? 0, t = (a.currentTime ?? 0) + dt;
      if (t >= end && end !== Infinity) { a.__led = false; a.finish(); } else a.currentTime = t;
    }
  };
  const breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  const U = window.__urok = {
    wait: true, readyAt: 0, konec, cuts, opened,
    /** сколько кадров по 1/30 с прожить; рисуется только последний, и только если draw */
    async run(frames, draw = false) {
      const rows = [];
      for (let i = 0; i < frames; i++) {
        mute = true; once(1000 / 60); await breathe();
        mute = !(draw && i === frames - 1); looks = new Map(); calls = triangles = turned = 0;
        once(1000 / 60); await breathe();
        let main = null; for (const l of looks.values()) if (!main || l.n > main.n) main = l;
        rows.push({ calls, triangles: Math.round(triangles), turned, view: main?.view ?? null, proj: main?.proj ?? null });
      }
      return { rows, konec: konec.length };
    },
    state: () => ({ clears: [...clears].map((c) => c.split(',').map(Number)), programs: programs.size,
      broken: [...programs].filter(({ gl, p }) => !gl.isContextLost() && !gl.getProgramParameter(p, gl.LINK_STATUS)).map(({ gl, p }) => (gl.getProgramInfoLog(p) ?? '').slice(0, 160)),
      lost: [...document.querySelectorAll('canvas')].some((c) => { try { return c.getContext('webgl2')?.isContextLost() ?? false; } catch { return false; } }) }),
    hide(on) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => on }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (on ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); },
    cover() { const r = [...document.querySelectorAll('canvas')].map((c) => c.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0]; return r ? [r.width / innerWidth, r.height / innerHeight] : null; },
  };
}

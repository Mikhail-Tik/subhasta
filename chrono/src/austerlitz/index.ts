/* austerlitz/index.ts — BOARD AU-1, `#austerlitz-sky`: the viewer lies on his back on the height of Pratzen, 20 November (2 December) 1805, about nine in the
   morning, and there is only the sky. The scene is the novel's («Война и мир», т. 1, ч. 3, гл. XVI); its sky is a reconstruction. He can turn his eyes a little and
   he can shut them; while they are shut the day goes by. No clock runs against him.

   It draws with WebGL 2 alone, three passes: the heaps at a part of the size, the sky over the whole of it, the grass and the staff. */
import { book, letters, onScreen, ready, wanted } from './book';
import { NOTHING, said, told, type Line, type Told } from './lines';
import { clamp, eyes, lidsOf, look, type Look } from './look';
import { FLOATS, near } from './near';
import { FULL_VS, HEAP_FS, NEAR_FS, NEAR_VS, SKY_FS, TILE_FS } from './shaders';
import { lead, pieces } from './sound';

declare global { interface Window { __CHRONO_AUDIO?: string; __sky?: { /** draws a second of the scene, whatever the clock says */ at(t: number, day?: number, shut?: number): void; cost(): number; scale(): number } } }
const TILE = 1024;

function program(gl: WebGL2RenderingContext, vs: string, fs: string): { p: WebGLProgram; at: Record<string, WebGLUniformLocation> } {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`austerlitz: ${gl.getShaderInfoLog(s) ?? ''}`);
    gl.attachShader(p, s); gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`austerlitz: ${gl.getProgramInfoLog(p) ?? ''}`);
  const at: Record<string, WebGLUniformLocation> = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; i < n; i++) { const u = gl.getActiveUniform(p, i)!; at[u.name] = gl.getUniformLocation(p, u.name)!; }
  return { p, at };
}

/** The picture: `draw` gives a look to the canvas; `scale` is the size of the heaps' picture to the window's. */
function painter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL 2 is needed');
  /* half floats keep the clouds free of steps; a machine that cannot draw into them gets bytes */
  const fine = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
  const inner = fine ? gl.RGBA16F : gl.RGBA8;
  const tileP = program(gl, FULL_VS, TILE_FS), heapP = program(gl, FULL_VS, HEAP_FS), skyP = program(gl, FULL_VS, SKY_FS), nearP = program(gl, NEAR_VS, NEAR_FS);
  const none = gl.createVertexArray(), stems = near(), hedge = gl.createVertexArray();
  gl.bindVertexArray(hedge); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, stems.data, gl.STATIC_DRAW);
  for (const [i, n, o] of [[0, 3, 0], [1, 3, 3], [2, 4, 6], [3, 4, 10]] as const) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, o * 4); }
  const picture = (w: number, h: number, wrap: number, levels = 1): WebGLTexture => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, inner, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const room = gl.createFramebuffer(), into = (t: WebGLTexture | null, w: number, h: number): void => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? room : null); if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); };
  const tile = picture(TILE, TILE, gl.REPEAT, 11);
  into(tile, TILE, TILE); gl.bindVertexArray(none); gl.useProgram(tileP.p); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindTexture(gl.TEXTURE_2D, tile); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteProgram(tileP.p);
  let heaps: WebGLTexture | null = null, hw = 0, hh = 0;
  /* the line of the book that was set last, for the window it was set for */
  const blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  let page: { line: Line; W: number; H: number; tex: WebGLTexture; size: [number, number] } | null = null;
  const tell = (q: { at: Record<string, WebGLUniformLocation> }, u: Record<string, number | readonly number[]>): void => {
    for (const [k, v] of Object.entries(u)) { const l = q.at[k]; if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else gl.uniform4fv(l, v); }
  };
  return {
    gl,
    /** sets a line of the book for this window, once, and gives its size in ems */
    type(line: Line): [number, number] {
      const W = canvas.width, H = canvas.height; if (page && page.line === line && page.W === W && page.H === H) return page.size;
      const { picture: from, size } = letters(line, W / H, H), tex = page?.tex ?? gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      page = { line, W, H, tex, size }; return size;
    },
    draw(l: Look, sharp: number, scale: number, words: Told = NOTHING): void {
      const W = canvas.width, H = canvas.height, w = Math.max(2, Math.ceil(W * scale)), h = Math.max(2, Math.ceil(H * scale));
      if (!heaps || w !== hw || h !== hh) { if (heaps) gl.deleteTexture(heaps); heaps = picture(w, h, gl.CLAMP_TO_EDGE); hw = w; hh = h; }
      const u = { ...l, ...words, sharp, grain: [1 / w, 1 / h], tall: H } as unknown as Record<string, number | readonly number[]>;
      gl.disable(gl.BLEND); gl.bindVertexArray(none);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tile);
      gl.useProgram(heapP.p); tell(heapP, u); gl.uniform1i(heapP.at.tile!, 0); into(heaps, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3);
      into(null, W, H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, heaps);
      gl.useProgram(skyP.p); tell(skyP, u); gl.uniform1i(skyP.at.tile!, 0); gl.uniform1i(skyP.at.heaps!, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, words !== NOTHING && page ? page.tex : blank); gl.uniform1i(skyP.at.words!, 2); gl.activeTexture(gl.TEXTURE1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(hedge); gl.useProgram(nearP.p); tell(nearP, u); gl.uniform1i(nearP.at.tile!, 0); gl.drawArrays(gl.TRIANGLES, 0, stems.count);
    },
  };
}

/** What he hears: the recording's own list of pieces (sound.ts) laid on the browser's clock from the moment the eyes open. The file comes with the first touch. */
function ears() {
  let ac: AudioContext | null = null, file: AudioBuffer | null = null, zero = 0, told = 0, skip = 0, late = 0;
  const base = window.__CHRONO_AUDIO ?? 'audio/';
  return {
    /** in the first touch: opens the sound, fetches it and has it ready; without it the scene goes on in silence */
    async open(): Promise<void> {
      try { ac = new AudioContext({ latencyHint: 'interactive' }); void ac.resume(); const a = await fetch(`${base}foley/austerlitz/lying.mp3`); if (!a.ok) throw new Error(`lying.mp3 ${a.status}`); file = await ac.decodeAudioData(await a.arrayBuffer()); skip = lead(file.getChannelData(0), file.sampleRate); }
      catch (e) { console.warn('austerlitz: no sound', e); }
    },
    begin(): void { if (ac) zero = ac.currentTime + 0.04; },
    /** the pieces of the next seconds, each once */
    step(t: number): void {
      if (!ac || !file || t + 6 < told) return;
      /* what is laid down now is heard later by as much as the machine and the loudspeaker take: the picture waits for it (now) */
      late = Math.min(0.3, (ac.outputLatency || ac.baseLatency || 0));
      for (const p of pieces(told, t + 12)) { const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = file; g.gain.value = p.loud; n.connect(g).connect(ac.destination); n.start(Math.max(ac.currentTime, zero + p.at), skip + p.cut, p.long); }
      told = t + 12;
    },
    hush(on: boolean): void { void (on ? ac?.suspend() : ac?.resume()); },
    /** the second that is in his ears now */
    now: (): number | null => (ac && file && ac.state === 'running' ? ac.currentTime - zero - late : null),
    stop(): void { void ac?.close(); ac = null; },
  };
}

const LABEL = 'Реконструкция. Высота у Працена, утро 20 ноября (2 декабря) 1805 года, глазами князя Андрея из романа Л. Н. Толстого: ты лежишь на спине, над тобой небо с серыми облаками.';

export function lie(host: HTMLElement): { leave(): void } {
  const off = new AbortController(), signal = off.signal, canvas = document.createElement('canvas'), heard = ears();
  host.textContent = '';
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', background: '#0a0807', touchAction: 'none', outline: 'none', cursor: 'none' });
  canvas.tabIndex = 0; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', LABEL);
  const button = (text: string): HTMLButtonElement => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    Object.assign(b.style, { position: 'fixed', left: '50%', bottom: '8vh', transform: 'translateX(-50%)', minHeight: '44px', padding: '10px 26px', font: '500 18px Manrope, system-ui, sans-serif', color: '#efe9df', background: 'rgba(16,13,11,.42)', border: '0', borderRadius: '22px', cursor: 'pointer', transition: 'opacity 1.6s' });
    return b;
  };
  const open = button('Открыть глаза'), shutter = button('Закрыть глаза');
  open.style.bottom = '46vh'; shutter.style.opacity = '0'; shutter.style.pointerEvents = 'none'; shutter.tabIndex = -1;
  host.append(canvas, open, shutter);
  /* while the page of the book is open the scene stands still, its sound too */
  let held = false, lines = wanted();
  const beside = book(host, { hold: (on) => { held = on; heard.hush(on); last = performance.now(); if (on) lift(); else canvas.focus({ preventScroll: true }); }, lines: (on) => { lines = on; } });
  const choice = beside.choice(); Object.assign(choice.style, { position: 'fixed', left: '50%', bottom: 'calc(46vh - 64px)', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: '15px', opacity: '.8' }); host.append(choice);
  const paint = painter(canvas), calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;

  let ratio = Math.min(devicePixelRatio, 1.5), scale = 0.5, slow = 0, cost = 0;
  const size = (): void => { canvas.width = Math.round(innerWidth * ratio); canvas.height = Math.round(innerHeight * ratio); };
  size(); addEventListener('resize', size, { signal });

  const want = { x: 0, y: 0 }, gaze = { x: 0, y: 0 };
  /* the clock of the scene goes only while it is looked at; `down` — when the eyes were shut, `up` — when they opened again */
  let t = 0, last = 0, living = false, id = 0, down = Infinity, up = Infinity, before = 0, still = false;
  const lids = (): { shut: number; day: number } => { const e = eyes(t, down, up); return { shut: Math.max(e.shut, lidsOf(t)), day: Math.max(before, e.day) }; };
  const close = (): void => { if (!living || t < 3 || (down <= t && up > t)) return; before = lids().day; down = t; up = Infinity; };
  const lift = (): void => { if (down <= t && up === Infinity) up = Math.max(t, down + 0.8); };
  const frame = (now: number): void => {
    id = requestAnimationFrame(frame);
    let dt = clamp((now - last) / 1000, 0, 0.1); last = now;
    if (!living) { if (!still) { still = true; paint.draw(look(0, 0, 1, canvas.width / canvas.height), 0, scale); } return; }
    /* the sound leads where it plays: the two may never part */
    if (held) dt = 0;
    const by = held ? null : heard.now(); t = by !== null && Math.abs(by - t) < 0.4 ? t + dt + clamp(by - t - dt, -0.004, 0.004) : t + dt;
    if (!held) heard.step(t);
    const k = 1 - Math.exp(-dt * 1.7); gaze.x += (want.x - gaze.x) * k; gaze.y += (want.y - gaze.y) * k;
    const e = lids(), l = look(t, e.day, e.shut, canvas.width / canvas.height, gaze, calm);
    const s = lines ? said(t, e.day, up === Infinity ? 0 : t - up, e.shut) : null, w = s ? told(s, t, e.day, canvas.width / canvas.height, paint.type(s.line), calm) : NOTHING;
    paint.draw(l, t, scale, w);
    beside.stand(s && s.come > 0.5 && s.gone < 0.5 ? s.line : null, s ? onScreen(l, w) : null);
    shutter.style.opacity = t > 34 && e.shut === 0 && before + e.day < 0.5 ? '0.85' : '0'; shutter.style.pointerEvents = shutter.style.opacity === '0' ? 'none' : 'auto'; shutter.tabIndex = shutter.style.opacity === '0' ? -1 : 0;
    /* a machine that cannot keep up gets coarser heaps first, then a coarser picture; it is not given back, or it would swing */
    cost += (dt * 1000 - cost) * 0.05; slow = t > 2 && cost > 19.5 ? slow + dt : 0;
    if (slow > 1.2) { slow = 0; cost = 12; if (scale > 0.26) scale *= 0.75; else if (ratio > 0.7) { ratio *= 0.8; size(); } }
  };
  let called = false;
  const wake = (): void => {
    if (called) return; called = true; open.style.opacity = '0'; open.disabled = true; choice.remove(); void ready();
    /* the blow is heard in the very moment it falls: the scene waits for its sound, though not for ever */
    void Promise.race([heard.open(), new Promise((r) => setTimeout(r, 6000))]).then(() => { if (signal.aborted) return; heard.begin(); living = true; last = performance.now(); open.remove(); canvas.focus({ preventScroll: true }); });
  };
  open.addEventListener('click', wake, { signal });
  canvas.addEventListener('pointermove', (e) => { want.x = (e.clientX / innerWidth - 0.5) * 0.17; want.y = -(e.clientY / innerHeight - 0.5) * 0.12; }, { signal });
  /* a press shuts the eyes, letting go opens them */
  for (const b of [canvas, shutter] as HTMLElement[]) { b.addEventListener('pointerdown', (e: PointerEvent) => { if (e.button === 0) { close(); try { b.setPointerCapture(e.pointerId); } catch { /* a pointer already gone */ } } }, { signal }); for (const k of ['pointerup', 'pointercancel'] as const) b.addEventListener(k, lift, { signal }); }
  addEventListener('keydown', (e) => { if ((e.code !== 'Space' && e.code !== 'Enter') || held || (living && e.target instanceof HTMLButtonElement && e.target !== shutter)) return; if (!living) { if (!(e.target instanceof HTMLButtonElement)) { e.preventDefault(); wake(); } } else if (!e.repeat) { e.preventDefault(); close(); } }, { signal });
  addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'Enter') lift(); }, { signal });
  document.addEventListener('visibilitychange', () => { heard.hush(document.hidden || held); last = performance.now(); if (document.hidden) lift(); }, { signal });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); }, { signal });
  id = requestAnimationFrame(frame);
  window.__sky = { at: (s, day = 0, shut = 0) => { cancelAnimationFrame(id); paint.draw(look(s, day, shut, canvas.width / canvas.height), s, scale); }, cost: () => cost, scale: () => scale };
  return { leave(): void { off.abort(); cancelAnimationFrame(id); heard.stop(); paint.gl.getExtension('WEBGL_lose_context')?.loseContext(); host.textContent = ''; delete window.__sky; } };
}

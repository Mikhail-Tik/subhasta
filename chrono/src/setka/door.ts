/* setka/door.ts — вход в сцену из сетки и обратно. Картинка вещи раскрывается на весь экран и держит его, пока сцена в рамке не нарисовала
   первый кадр; уходя, сцена тает, и картинка садится на своё место. Сами сцены отсюда не правятся: их адреса и платье те же, что в «8 классе». */
import natriy from '../klass/natriy.webp';
import gallij from '../open/gallij.webp';
import gonets from '../open/gonets.webp';
import { readEnd, readMessage, type SceneEnd } from '../klass/codes';
import { SCENES } from '../klass/scenes';

export interface Door { picture: string; focus: string; go: string }
/** id урока → дверь. Вещь в сетке живая, если её урок есть здесь */
export const DOORS: Readonly<Record<string, Door>> = {
  shchelochnye: { picture: natriy, focus: '46% 50%', go: 'К опыту' },
  gallij: { picture: gallij, focus: '50% 50%', go: 'К опыту' },
  gonets: { picture: gonets, focus: '52% 50%', go: 'В дорогу' },
};

/** Возвращает «уйти из сцены». `gone` — когда всё село на место, `out` — человек просит уйти сам. */
export function door(root: HTMLElement, id: string, from: HTMLElement, quiet: boolean, gone: () => void, out: () => void): () => void {
  const scene = SCENES[id], d = DOORS[id]!, off = new AbortController(), { signal } = off, r = from.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const box = document.createElement('div'); box.className = 'st-scene';
  box.innerHTML = `<img src="${d.picture}" alt="" style="object-position:${d.focus}"><div class="st-stage"></div><button class="st-x" aria-label="Назад к сетке"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="st-after" hidden><button class="st-main">Назад к сетке</button></div>`;
  root.append(box);
  const img = box.querySelector('img')!, host = box.querySelector<HTMLElement>('.st-stage')!, after = box.querySelector<HTMLElement>('.st-after')!;
  const shut = `inset(${Math.max(0, r.top)}px ${Math.max(0, W - r.right)}px ${Math.max(0, H - r.bottom)}px ${Math.max(0, r.left)}px)`;
  const ms = quiet ? 1 : 620, opts: KeyframeAnimationOptions = { duration: ms, easing: 'cubic-bezier(.3,.05,.15,1)', fill: 'both' };
  img.animate([{ clipPath: shut }, { clipPath: 'inset(0)' }], opts);
  box.querySelector<HTMLElement>('.st-x')!.onclick = out; after.querySelector('button')!.onclick = out;
  const over = (e: SceneEnd | undefined): void => { if (e?.done) after.hidden = false; else if (e) out(); };
  let frame: HTMLIFrameElement | undefined;
  if (scene && 'hash' in scene) {
    const f = frame = document.createElement('iframe'); f.title = id; f.allow = 'autoplay; fullscreen'; f.src = `${location.pathname}${scene.all ? '?all' : ''}#${scene.hash}`;
    addEventListener('message', (e) => { if (e.source === f.contentWindow && e.origin === location.origin) over(readMessage(e.data, id)); }, { signal });
    f.addEventListener('load', () => {
      const w = f.contentWindow, doc = f.contentDocument; if (!w || !doc) return;
      w.addEventListener('urok-konec', (e) => over(readEnd((e as CustomEvent).detail, id)));
      if (scene.css) { const s = doc.createElement('style'); s.textContent = scene.css; doc.body.append(s); }
      const t0 = performance.now(), look = setInterval(() => { if (doc.querySelector('[data-ready=true]') || performance.now() - t0 > 9000) { clearInterval(look); host.classList.add('is-on'); w.focus(); } }, 120);
      signal.addEventListener('abort', () => clearInterval(look));
    });
    /* рамка приходит, когда картинка уже раскрылась: чтение сцены не дёргает её полёт */
    setTimeout(() => { if (!signal.aborted) host.append(f); }, ms + 40);
  }
  return () => {
    off.abort(); after.hidden = true; host.classList.remove('is-on'); frame?.dispatchEvent(new Event('release'));
    const fade = quiet ? 1 : 360;
    setTimeout(() => { frame?.remove(); void img.animate([{ clipPath: 'inset(0)' }, { clipPath: shut }], opts).finished.then(() => { box.remove(); gone(); }); }, host.childElementCount ? fade : 0);
    box.classList.add('is-leaving');
  };
}

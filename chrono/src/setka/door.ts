/* setka/door.ts — вход в сцену из сетки и обратно. Картинка вещи раскрывается на весь экран и держит его, пока сцена в рамке не нарисовала
   первый кадр; уходя, сцена тает, и картинка садится на своё место. Сами сцены отсюда не правятся: их адреса и платье те же, что в «8 классе». */
import strelka from '../faraday/door.webp';
import litiy from '../klass/litiy.webp';
import natriy from '../klass/natriy.webp';
import gallij from '../open/gallij.webp';
import gonets from '../open/gonets.webp';
import { readEnd, readMessage, type SceneEnd } from '../klass/codes';
import { SCENES } from '../klass/scenes';

export interface Door { picture: string; focus: string; go: string }
/** id урока → дверь. Вещь в сетке живая, если её урок есть здесь */
export const DOORS: Readonly<Record<string, Door>> = {
  strelka: { picture: strelka, focus: '49% 52%', go: 'К опыту' },
  shchelochnye: { picture: natriy, focus: '46% 50%', go: 'К опыту' },
  litiy: { picture: litiy, focus: '36% 62%', go: 'К опыту' },
  gallij: { picture: gallij, focus: '50% 50%', go: 'К опыту' },
  gonets: { picture: gonets, focus: '52% 50%', go: 'В дорогу' },
};

// The induction scene precedes the catalogue update. Remove its exception
// when the map owner clears budet for indukciya.
export function doorFor(n?: {id:string; scene:string|null; budet?:boolean}) {
  if(!n?.scene || (n.budet && !(n.id==='indukciya' && n.scene==='strelka'))) return;
  return DOORS[n.scene];
}

const size = (e: HTMLElement): { iw: number; ih: number } => (e instanceof HTMLImageElement && e.naturalWidth ? { iw: e.naturalWidth, ih: e.naturalHeight } : { iw: 1200, ih: 600 });
/** Возвращает «уйти из сцены». `gone` — когда всё село на место, `out` — человек просит уйти сам. */
export function door(root: HTMLElement, id: string, from: HTMLElement, quiet: boolean, gone: () => void, out: () => void): () => void {
  const scene = SCENES[id], d = DOORS[id]!, off = new AbortController(), { signal } = off, r = from.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  const box = document.createElement('div'); box.className = 'st-scene';
  box.innerHTML = `<img src="${d.picture}" alt=""><div class="st-stage"></div><button class="st-x" aria-label="Назад к сетке"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="st-after" hidden><button class="st-main">Назад к сетке</button></div>`;
  root.append(box);
  const img = box.querySelector('img')!, host = box.querySelector<HTMLElement>('.st-stage')!, after = box.querySelector<HTMLElement>('.st-after')!;
  /* одна и та же картинка: в двери она обрезана по-своему, на весь экран по-своему. Слой целой картинки переезжает из одного места в другое */
  const { iw, ih } = size(from), [fx, fy] = d.focus.split(' ').map((v) => parseFloat(v) / 100) as [number, number], sF = Math.max(W / iw, H / ih), sD = Math.max(r.width / iw, r.height / ih), k = sD / sF;
  const L = (W - iw * sF) * fx, T = (H - ih * sF) * fy, l = r.left + (r.width - iw * sD) * fx, t = r.top + (r.height - ih * sD) * fy;
  img.style.cssText = `left:${L}px;top:${T}px;width:${iw * sF}px;height:${ih * sF}px`;
  const cut = (x0: number, y0: number, x1: number, y1: number, q: number, ox: number, oy: number): string => `inset(${(y0 - oy) / q}px ${iw * sF - (x1 - ox) / q}px ${ih * sF - (y1 - oy) / q}px ${(x0 - ox) / q}px)`;
  const shut: Keyframe = { transform: `translate(${l - L}px,${t - T}px) scale(${k})`, clipPath: cut(r.left, Math.max(0, r.top), r.right, Math.max(0, r.bottom), k, l, t) }, full: Keyframe = { transform: 'none', clipPath: cut(0, 0, W, H, 1, L, T) };
  const ms = quiet ? 1 : 620, opts: KeyframeAnimationOptions = { duration: ms, easing: 'cubic-bezier(.3,.05,.15,1)', fill: 'both' };
  img.animate([shut, full], opts);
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
    setTimeout(() => { frame?.remove(); void img.animate([full, shut], opts).finished.then(() => { box.remove(); gone(); }); }, host.childElementCount ? fade : 0);
    box.classList.add('is-leaving');
  };
}

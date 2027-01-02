/* klass/stage.ts — сцена во весь экран поверх раздела. Крестик виден всегда. Конец сцены: её собственная последняя строка и под ней
   дороги дальше. Всё, чего сцене не хватает на телефоне, добавлено здесь, снаружи. */
import type { SceneEnd } from './codes';
import { readEnd, readMessage } from './codes';
import { esc } from './html';
import type { Lesson } from './lessons';
import type { Scene } from './scenes';

export interface Way { label: string; go: (end?: SceneEnd) => void }
/** `close` — крестик; `ways` — кнопки в конце сцены. Возвращает «убрать сцену». */
export function stage(x: Lesson, scene: Scene, close: (end?: SceneEnd) => void, ways: readonly Way[]): () => void {
  const off = new AbortController(), { signal } = off;
  const box = document.createElement('div');
  box.className = 'kl-scene';
  box.dataset.scene = x.id;
  box.innerHTML = `<div class="kl-host"><p>${esc(x.title)}</p></div><button class="kl-x" aria-label="Закрыть сцену"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M6 18 18 6"/></svg></button><div class="kl-end" hidden></div>`;
  const host = box.querySelector<HTMLElement>('.kl-host')!, end = box.querySelector<HTMLElement>('.kl-end')!;
  let gone = false, record: SceneEnd | undefined, said: SceneEnd | undefined, drop = (): void => {};
  const leave = (): void => {
    if (gone) return;
    gone = true;
    off.abort();
    drop();
    box.remove();
    document.documentElement.classList.remove('kl-still');
  };
  const out = (go: (end?: SceneEnd) => void): void => { if (!gone) { leave(); go(record); } };
  const finish = (r: SceneEnd | undefined, text = ''): void => {
    if (gone || !end.hidden) return;
    record = r;
    end.innerHTML = `${text ? `<p>${esc(text)}</p>` : ''}${ways.map((w, i) => `<button data-way="${i}">${esc(w.label)}</button>`).join('')}`;
    end.hidden = false;
  };
  end.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-way]'); if (b) out(ways[+b.dataset.way!]!.go); });
  box.querySelector('.kl-x')!.addEventListener('click', () => out(close));
  document.body.append(box);
  document.documentElement.classList.add('kl-still');
  const failed = (e: unknown): void => { console.error(e); if (!gone) { host.textContent = ''; finish(undefined, 'Сцена не открылась. Обновите страницу.'); } };

  if ('hash' in scene) {
    const frame = document.createElement('iframe');
    frame.title = x.title;
    frame.src = `${location.pathname}${scene.all ? '?all' : ''}#${scene.hash}`;
    frame.allow = 'autoplay; fullscreen';
    /* сцена говорит о конце любым из трёх путей: событие своего окна, событие рамки или postMessage */
    /* `done: false` — ученик нажал в сцене «Выйти»: рамка закрывается, как от крестика */
    const over = (r: SceneEnd | undefined): void => { if (r?.done) finish(r); else if (r) out(close); };
    const ended = (e: Event): void => { over(readEnd((e as CustomEvent).detail, x.id)); };
    addEventListener('message', (e) => { if (e.source === frame.contentWindow && e.origin === location.origin) over(readMessage(e.data, x.id)); }, { signal });
    const dress = (): void => {
      const d = frame.contentDocument;
      if (!d || !scene.css) return;
      const s = d.createElement('style');
      s.textContent = scene.css;
      d.body.append(s);
    };
    frame.addEventListener('urok-konec', ended);
    frame.addEventListener('load', () => { frame.contentWindow?.addEventListener('urok-konec', ended); frame.contentWindow?.focus(); dress(); });
    drop = () => { frame.dispatchEvent(new Event('release')); };
    host.replaceChildren(frame);
    return leave;
  }

  addEventListener('urok-konec', (e) => { const r = readEnd((e as CustomEvent).detail, x.id); if (r) { said = r; finish(r); } }, { signal });
  /* ссылки сцены ведут со страницы: внутри урока «Выйти» значит закрыть сцену, источники открываются рядом */
  host.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (a && a.target !== '_blank') { e.preventDefault(); e.stopPropagation(); out(close); }
  }, { capture: true, signal });
  /* iPhone даёт звук только по отпусканию пальца, а сцена просит его по касанию: повторяем её просьбу внутри жеста */
  const wake = (): void => { host.querySelector('.mp')?.dispatchEvent(new PointerEvent('pointermove')); };
  for (const k of ['touchend', 'click'] as const) host.addEventListener(k, wake, { capture: true, passive: true, signal });
  /* щипок и двойное касание не увеличивают страницу под сценой */
  box.addEventListener('gesturestart', (e) => e.preventDefault(), { signal });
  box.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false, signal });

  scene.open().then(async (open) => {
    if (gone) return;
    const live = await open(host);
    if (gone) { live.leave(); return; }
    drop = () => live.leave();
    /* о конце сцена говорит сама. Здесь только кнопки: ученик вернулся на шаг назад — они уходят, дошёл снова — возвращаются */
    const last = host.querySelector<HTMLElement>('.ml-final');
    if (!last) return;
    const see = (): void => {
      if (last.dataset.now !== 'light' || last.hidden) end.hidden = true;
      else if (said) finish(said);
    };
    const watch = new MutationObserver(see);
    watch.observe(last, { attributes: true, attributeFilter: ['data-now', 'hidden'] });
    signal.addEventListener('abort', () => watch.disconnect());
    see();
  }).catch(failed);
  return leave;
}

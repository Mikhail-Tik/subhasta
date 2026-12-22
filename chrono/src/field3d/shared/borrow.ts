/* field3d/shared/borrow.ts — what a place borrows from the globe while it is open, and how it is given back.

   A 1:1 scene (field3d/room) and the Paris pilot (field3d/pilot) draw on the globe's own canvas and renderer: on the way in they
   hide the globe's root, move the canvas into their own host, switch the renderer's shadows on and write the page's title. If the
   place then fails while it is being built — a bad part in a scene's data, a shader that will not link — nothing used to undo
   that: the page stayed black, the error line was written into the hidden root, and «Глобус» had nothing to take down.

   `borrow` writes down the state first; `giveBack` restores it whatever the place managed to change: the canvas in its home with
   its own class, attributes and style, the globe's root shown, the shadows as they were, the title, and every host the place had
   already hung on the page taken off. It is safe to call twice. The places' own `dispose` keeps doing the same by hand for the
   case that went well; this is the way back for the case that did not. */

/** The renderer's part a place changes: the render target, the frame counters' reset and the shadow map's settings. */
export interface LentRenderer {
  domElement: HTMLCanvasElement;
  shadowMap: { enabled: boolean; type: number; autoUpdate: boolean; needsUpdate: boolean };
  info: { autoReset: boolean };
  setRenderTarget(target: null): void;
  renderLists: { dispose(): void };
}

export interface Loan {
  /** Everything a place may have changed is put back; hosts it appended to `parent` are removed. Safe to call twice. */
  giveBack(): void;
}

/** A place that threw while it was being built: the page says so in its own words instead of «проверьте соединение». */
export const PLACE_BUILD_ERROR = 'PlaceBuildError';
export function placeBuildError(cause: unknown): Error {
  const e = new Error(`the place did not build: ${cause instanceof Error ? cause.message : String(cause)}`, { cause });
  e.name = PLACE_BUILD_ERROR;
  return e;
}

export function borrow(renderer: LentRenderer, parent: HTMLElement, page: { title: string } = document): Loan {
  const title = page.title;
  const { enabled, type, autoUpdate, needsUpdate } = renderer.shadowMap;
  const autoReset = renderer.info.autoReset;
  const canvas = renderer.domElement, home = canvas.parentElement;
  const label = canvas.getAttribute('aria-label'), tab = canvas.getAttribute('tabindex');
  const classes = canvas.className, style = canvas.style.cssText;
  const marks = new Set(Object.keys(canvas.dataset));
  const hidden = home?.hidden ?? false, inert = home?.inert ?? false;
  const before = new Set<Element>(Array.from(parent.children));
  let given = false;
  return {
    giveBack() {
      if (given) return;
      given = true;
      renderer.setRenderTarget(null);
      renderer.renderLists.dispose();
      renderer.info.autoReset = autoReset;
      Object.assign(renderer.shadowMap, { enabled, type, autoUpdate, needsUpdate });
      canvas.className = classes;
      canvas.style.cssText = style;
      for (const [name, value] of [['aria-label', label], ['tabindex', tab]] as const)
        if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
      for (const key of Object.keys(canvas.dataset)) if (!marks.has(key)) delete canvas.dataset[key];
      if (home) {
        if (canvas.parentElement !== home) home.prepend(canvas);
        home.hidden = hidden; home.inert = inert;
      }
      /* the host the place hung beside the globe (and anything else it added there) goes; the canvas is already out of it */
      for (const child of Array.from(parent.children)) if (!before.has(child) && child !== home) child.remove();
      page.title = title;
    },
  };
}

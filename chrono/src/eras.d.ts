/* `virtual:chrono-eras` (vite.config.ts): the cartridges the page can open, each by its core file and its shelves' files, and the
   world's own layers (the rivers); paths beside the page. */
declare module 'virtual:chrono-eras' {
  const eras: { default: string; routes: typeof import('./data/eras/index').GROUND_ROUTES; bundles: typeof import('./data/eras/index').GROUND_BUNDLES; eras: Record<string, { core: string; shelves: Record<string, string | string[]> }>; world: { rivers: string } };
  export default eras;
}

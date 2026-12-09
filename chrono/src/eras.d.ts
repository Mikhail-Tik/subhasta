/* `virtual:chrono-eras` (vite.config.ts): the cartridges the page can open, each by its core file and its shelves' files, paths
   beside the page. */
declare module 'virtual:chrono-eras' {
  const eras: { default: string; eras: Record<string, { core: string; shelves: Record<string, string> }> };
  export default eras;
}

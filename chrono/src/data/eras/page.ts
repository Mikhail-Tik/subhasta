/* What lies beside the cartridges and is read by the page from files next to it (no request leaves the page's own folder). The
   cartridges themselves come to the page by `virtual:chrono-eras` (vite.config.ts): each its core and its shelves (core/shelves.ts);
   the whole cartridge, for the tests and the tools, is in ./index.ts. */

/** «Находки» (core/finds.ts): the list tools/gen_finds_<era>.py writes, read from a file beside the page; a page without it has no finds. */
export const FINDS: Readonly<Record<string, string>> = { 'war-1812': 'field/1812-finds.json' };

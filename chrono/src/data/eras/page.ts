/* The cartridges as the page loads them: the light part built into the page, the heavy shelves read from files beside it
   (laid there by tools/pack.mjs next to the relief; no request leaves the page's own folder). The whole cartridge, for the tests
   and the tools, is in ./index.ts. */
import { era1812Base } from './1812/base';
import grounds1812 from './1812/grounds.generated.json';

export const PAGE_CARTRIDGES: Readonly<Record<string, { base: Record<string, unknown>; rest: Record<string, string> }>> = {
  'war-1812': { base: era1812Base, rest: { battles: 'field/1812-battles.json' } },
};
/** «Находки» (core/finds.ts): the list tools/gen_finds_<era>.py writes, read from a file beside the page; a page without it has no finds. */
export const FINDS: Readonly<Record<string, string>> = { 'war-1812': 'field/1812-finds.json' };
export const GROUNDS: Readonly<Record<string, unknown>> = { 'war-1812': grounds1812 };
export const DEFAULT_CARTRIDGE = 'war-1812';

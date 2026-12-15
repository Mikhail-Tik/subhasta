import type {StreetOptions, StreetVisit} from '../entry.mjs'
export function mountWorld(host: HTMLElement, options: StreetOptions & {
  // Pass the host's complete Three namespace. Structural type avoids
  // requiring a second three installation relative to the data folder.
  THREE: { readonly REVISION: string, WebGLRenderer: new (...args: never[]) => unknown }
  storage?: Storage | null
}): StreetVisit

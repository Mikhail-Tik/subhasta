/* The files beside the page that the tests read, as the page fetches them: a grid file (field3d/gridfile.ts) as its bytes, the
   rest as JSON. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { groundBytes } from '../src/field3d/ground';

export const RELIEF = join(__dirname, '..', '..', 'docs', 'img', 'relief');
export const relief = (f: string): unknown => {
  const b = readFileSync(join(RELIEF, f));
  return f.endsWith('.png') ? b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) : JSON.parse(new TextDecoder().decode(b));
};
/** the plan of 1812 tied to a ground, named after the ground's file */
export const planOf = (ground: string): string => ground.replace(/-ground\.(json|png)$/, '-plan1812.json');
/** a ground's heights and marks, read as the page reads them */
export const groundOf = (m: { files: { ground: string } }): ReturnType<typeof groundBytes> => groundBytes(relief(m.files.ground));

/* The product's name is not final (CLAUDE.md §7): it reaches the screen and the build from one line, `PRODUCT_NAME` in brand.ts.
   No other file of the source spells it (task F-12). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRODUCT_NAME } from '../src/brand';

const root = join(__dirname, '..', 'src');
/* every file of the source that is read as text, by its path from src/ (a name with no extension is a folder) */
function files(dir = '', out: string[] = []): string[] {
  let names: string[];
  try { names = readdirSync(join(root, dir)); } catch { return out; }   // a file with no extension
  for (const name of names) {
    const path = dir ? `${dir}/${name}` : name;
    if (!name.includes('.')) files(path, out);
    else if (/\.(ts|css|html|json)$/.test(name)) out.push(path);
  }
  return out;
}

describe('the product\'s name', () => {
  it('is spelt in brand.ts and nowhere else in the source', () => {
    const spelt = files().filter((f) => readFileSync(join(root, f), 'utf8').includes(PRODUCT_NAME));
    expect(spelt).toEqual(['brand.ts']);
  });

  it('a 1:1 scene and the pilot write their titles with it', () => {
    expect(readFileSync(join(root, 'field3d/room/index.ts'), 'utf8')).toMatch(/document\.title = `[^`]*\| \$\{PRODUCT_NAME\}`/);
    expect(readFileSync(join(root, 'field3d/pilot/index.ts'), 'utf8')).toMatch(/document\.title = `[^`]*\| \$\{PRODUCT_NAME\}`/);
  });
});

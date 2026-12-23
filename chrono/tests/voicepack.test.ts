/* The field's voice in the preview (tools/voicepack.mjs, D-33): each language one file, the manifest saying where each phase lies.
   Run on a copy of Borodino's own recordings: every phase is there, its piece is its recording byte for byte, and the preview's
   folder holds four files where it held sixty. */
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error a tool of the build, plain JavaScript
import { packVoices } from '../tools/voicepack.mjs';

const AUDIO = join(__dirname, '..', '..', 'docs', 'audio');
type Line = { file: string; pack?: { file: string; at: number; bytes: number } };
type Manifest = { voices: Record<string, unknown>; phases: Record<string, Line>[] };

describe.runIf(existsSync(join(AUDIO, 'borodino', 'narration.json')))('the field\'s voice in the preview: one file a language', () => {
  const dir = mkdtempSync(join(tmpdir(), 'voicepack-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(AUDIO, dir, { recursive: true });
  const before = JSON.parse(readFileSync(join(AUDIO, 'borodino', 'narration.json'), 'utf8')) as Manifest;
  (packVoices as (d: string) => void)(dir);
  const after = JSON.parse(readFileSync(join(dir, 'borodino', 'narration.json'), 'utf8')) as Manifest;

  it('gives every phase of every language its piece, the recording byte for byte', () => {
    for (const lang of Object.keys(before.voices)) {
      const whole = readFileSync(join(dir, 'borodino', `${lang}.bin`));
      before.phases.forEach((p, i) => {
        const pack = after.phases[i]![lang]!.pack!;
        expect(pack.file).toBe(`${lang}.bin`);
        const own = readFileSync(join(AUDIO, 'borodino', p[lang]!.file));
        expect(Array.from(whole.subarray(pack.at, pack.at + pack.bytes))).toEqual(Array.from(own));
      });
    }
  });

  it('leaves the folder four files: the manifest, the licence, a file a language', () => {
    const files = readdirSync(join(dir, 'borodino')).sort();
    expect(files).toEqual(['LICENSE.txt', ...Object.keys(before.voices).map((l) => `${l}.bin`), 'narration.json'].sort());
  });
});

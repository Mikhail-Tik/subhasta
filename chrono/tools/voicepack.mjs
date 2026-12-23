/* tools/voicepack.mjs — a field's voice in the preview: one file a language.

   tools/narrate.py writes one recording a phase and a language (Borodino: 29 phases × 2), and the website serves them so; the
   preview artifact holds at most 185 files (tools/measure.mjs). Here, in the preview's copy only, each language's recordings are
   joined into one file (`ru.bin`, `en.bin`), in the order of the phases, and the manifest says where each phase lies:
   `pack: { file, at, bytes }`. field3d/narrator.ts reads the file once and plays the phase's piece. Nothing is re-encoded: a piece
   is the recording, byte for byte. */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** In `audio` (a folder of fields, each with its narration.json): every language's recordings joined into one file. */
export function packVoices(audio) {
  for (const battle of existsSync(audio) ? readdirSync(audio) : []) {
    const at = join(audio, battle), manifest = join(at, 'narration.json');
    if (!existsSync(manifest)) continue;
    const m = JSON.parse(readFileSync(manifest, 'utf8'));
    for (const lang of Object.keys(m.voices ?? {})) {
      const pieces = [], name = `${lang}.bin`;
      let offset = 0;
      for (const p of m.phases ?? []) {
        const line = p[lang];
        if (!line?.file || !existsSync(join(at, line.file))) continue;
        const bytes = readFileSync(join(at, line.file));
        line.pack = { file: name, at: offset, bytes: bytes.length };
        offset += bytes.length; pieces.push(bytes);
      }
      if (!pieces.length) continue;
      writeFileSync(join(at, name), Buffer.concat(pieces));
      for (const p of m.phases) if (p[lang]?.pack) rmSync(join(at, p[lang].file));
      const dir = join(at, lang);
      if (existsSync(dir) && !readdirSync(dir).length) rmSync(dir, { recursive: true });
    }
    writeFileSync(manifest, JSON.stringify(m, null, 1) + '\n');
  }
}

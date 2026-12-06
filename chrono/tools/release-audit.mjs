/* Editorial sign-off for every registered cartridge, using the same rules as the reader. */
import { createServer } from 'vite';

const runner = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { CARTRIDGES } = await runner.ssrLoadModule('/src/data/eras/index.ts');
  const { checkEra } = await runner.ssrLoadModule('/src/core/validate.ts');
  for (const [id, era] of Object.entries(CARTRIDGES)) {
    const verdict = checkEra(era, { release: true });
    console.log(`${id}: ${verdict.errors.length} release errors, ${verdict.warnings.length} warnings`);
    for (const message of verdict.errors) console.error(`  error: ${message}`);
    for (const message of verdict.warnings) console.warn(`  warning: ${message}`);
    if (verdict.errors.length) process.exitCode = 1;
  }
} finally {
  await runner.close();
}

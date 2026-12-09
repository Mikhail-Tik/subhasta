import { createHash } from 'node:crypto';
import { type Plugin, runnerImport } from 'vite';
import { defineConfig } from 'vitest/config';

/* One page and the files beside it. The script is the engine; the fonts (WOFF2, as the packages ship them) are files next to it,
   read by the browser only for the faces a screen uses; every cartridge is cut into its core and its shelves (core/shelves.ts),
   files under era/<cartridge>/, read by the page when it needs them. Nothing is fetched from elsewhere.
   tools/pack.mjs then lays the page and its files out for the website and for the artifact. */

/** `virtual:chrono-eras`: the cartridges the page can open and the files of each; the files themselves are written beside the
 *  page, named by their content (a file that changes changes its name: a server may keep them for ever). The cartridges and the
 *  cut are read through Vite's own module runner, as the tests read them: one definition of each. */
function eras(): Plugin {
  type Cut = { files: Map<string, string>; manifest: string };
  let cut: Promise<Cut> | null = null;
  const src = (path: string): string => decodeURIComponent(new URL(path, import.meta.url).pathname);
  const make = async (): Promise<Cut> => {
    const quiet = { configFile: false as const, logLevel: 'silent' as const };
    const [{ module: shelves }, { module: list }] = await Promise.all([
      runnerImport<typeof import('./src/core/shelves')>(src('./src/core/shelves.ts'), quiet),
      runnerImport<typeof import('./src/data/eras/index')>(src('./src/data/eras/index.ts'), quiet),
    ]);
    const files = new Map<string, string>(), eras: Record<string, { core: string; shelves: Record<string, string> }> = {};
    for (const [id, whole] of Object.entries(list.CARTRIDGES)) {
      const { core, shelves: parts } = shelves.cutCartridge(whole as Record<string, unknown>);
      core.grounds = list.GROUNDS[id];
      const put = (name: string, data: unknown): string => {
        const text = JSON.stringify(data);
        const path = `era/${id}/${name}.${createHash('sha256').update(new TextEncoder().encode(text)).digest('hex').slice(0, 10)}.json`;
        files.set(path, text);
        return path;
      };
      eras[id] = { core: put('core', core), shelves: Object.fromEntries(Object.entries(parts).map(([n, s]) => [n, put(n, s)])) };
    }
    return { files, manifest: JSON.stringify({ default: list.DEFAULT_CARTRIDGE, eras }) };
  };
  const ready = (): Promise<Cut> => (cut ??= make());
  return {
    name: 'chrono-eras',
    resolveId: (id) => (id === 'virtual:chrono-eras' ? '\0chrono-eras' : null),
    async load(id) { return id === '\0chrono-eras' ? `export default ${(await ready()).manifest};` : null; },
    async generateBundle() { for (const [fileName, source] of (await ready()).files) this.emitFile({ type: 'asset', fileName, source }); },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = String((req as { url?: string }).url ?? '').split('?')[0]!.replace(/^\/+/, '');
        if (!path.startsWith('era/')) { next(); return; }
        ready().then(({ files }) => {
          const text = files.get(path);
          if (text === undefined) { next(); return; }
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(text);
        }, next);
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [eras()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: (file: string) => !file.endsWith('.woff2'),
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});

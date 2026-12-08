import { defineConfig } from 'vitest/config';

/* One page and the files beside it: shaders and the era package are inlined; the fonts (WOFF2, as the packages ship them) are
   files next to the page, read by the browser only for the faces a screen uses. Nothing is fetched from elsewhere.
   tools/pack.mjs then folds the script and the styles into the page itself (the website's copy and the artifact's). */
export default defineConfig({
  base: './',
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

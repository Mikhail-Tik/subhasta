import { defineConfig } from 'vitest/config';

/* One page, nothing fetched at run time but the relief textures that sit beside it: fonts, shaders and the era package are inlined.
   tools/pack.mjs then folds the script and the styles into the page itself (the website's copy and the artifact's). */
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});

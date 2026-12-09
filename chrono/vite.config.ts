import { defineConfig } from 'vitest/config';

/* The shaders' prose stays in the source and leaves the page: in every template string tagged /* glsl *\/ the comments are cut and
   the runs of spaces folded (line breaks are kept: the preprocessor's lines need them). Nothing else is touched. */
const glslTrim = {
  name: 'glsl-trim',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!id.endsWith('.ts') || !code.includes('/* glsl */')) return null;
    return code.replace(/\/\* glsl \*\/ `([^`]*)`/g, (_m, body: string) => {
      const out = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n');
      return `/* glsl */ \`${out}\``;
    });
  },
};

/* One page, nothing fetched at run time but the relief textures that sit beside it: fonts, shaders and the era package are inlined.
   tools/pack.mjs then folds the script and the styles into the page itself (the website's copy and the artifact's). */
export default defineConfig({
  base: './',
  plugins: [glslTrim],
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

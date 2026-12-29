import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { type Plugin, runnerImport } from 'vite';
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

/* three.js ships its shader chunks as indented strings: the tabs and spaces that open each line leave the page as they are. Only in
   its own build file, the runs that open a line are cut and empty lines dropped; every line break stays (the preprocessor's lines
   need them). The first screen −4.3 KB (measured by codex-opus, BOARD D-18). */
const threeShaderIndent = {
  name: 'three-shader-indent',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    const file = id.split('?')[0]!;
    if (/[\\/]three[\\/]build[\\/]three\.module\.js$/.test(file)) return code.replace(/\\n(?:\\t|[ ])+/g, '\\n').replace(/(?:\\n){2,}/g, '\\n');
    /* …and in its source modules, which the page reads (resolve.alias below, D-47): each chunk there is a template string with its
       comments in; it is folded as three's own build folds it (the comments cut, the empty lines dropped) and then as above, so the
       page gets the very strings the build file holds (all 145 compared, D-47) */
    if (/[\\/]three[\\/]src[\\/]renderers[\\/]shaders[\\/].*\.glsl\.js$/.test(file)) {
      return code.replace(/\/\* glsl \*\/`([\s\S]*?)`/g, (_m, body: string) => JSON.stringify(body.trim().replace(/\r/g, '').replace(/[ \t]*\/\/.*\n/g, '')
        .replace(/[ \t]*\/\*[\s\S]*?\*\//g, '').replace(/\n{2,}/g, '\n').replace(/\n(?:\t|[ ])+/g, '\n').replace(/\n{2,}/g, '\n')));
    }
    return null;
  },
};

/* One page and the files beside it. The script is the engine; the fonts (WOFF2, as the packages ship them) are files next to it,
   read by the browser only for the faces a screen uses; every cartridge is cut into its core and its shelves (core/shelves.ts),
   files under era/<cartridge>/, read by the page when it needs them. Nothing is fetched from elsewhere.
   tools/pack.mjs then lays the page and its files out for the website and for the artifact. */

/** `virtual:chrono-eras`: the cartridges the page can open and the files of each, and the world's own layers (the rivers); the
 *  files themselves are written beside the page, named by their content (a file that changes changes its name: a server may keep
 *  them for ever). The cartridges and the cut are read through Vite's own module runner, as the tests read them: one definition. */
/** a cartridge's grounds without what only the tools read (see the core's cut below) */
const slimGrounds = (raw: unknown): unknown => {
  const g = raw as { grounds?: Record<string, unknown>[] } | undefined;
  if (!g || !Array.isArray(g.grounds)) return raw;
  return { ...g, grounds: g.grounds.map(({ anchors: _a, sha256: _s, ...rest }) => rest) };
};
function eras(): Plugin {
  type Cut = { files: Map<string, string>; manifest: string };
  let cut: Promise<Cut> | null = null;
  const src = (path: string): string => decodeURIComponent(new URL(path, import.meta.url).pathname);
  const make = async (): Promise<Cut> => {
    const quiet = { configFile: false as const, logLevel: 'silent' as const };
    const [{ module: shelves }, { module: list }, { module: pack }, { module: rivers }] = await Promise.all([
      runnerImport<typeof import('./src/core/shelves')>(src('./src/core/shelves.ts'), quiet),
      runnerImport<typeof import('./src/data/eras/index')>(src('./src/data/eras/index.ts'), quiet),
      runnerImport<typeof import('./src/globe/riverpack')>(src('./src/globe/riverpack.ts'), quiet),
      runnerImport<{ default: { source: string; unit: number; rivers: { r: number; c: number[] }[] } }>(src('./src/data/geo/rivers.json'), quiet),
    ]);
    const files = new Map<string, string>(), eras: Record<string, { core: string; shelves: Record<string, string | string[]> }> = {};
    const named = (stem: string, text: string): string => {
      const path = `${stem}.${createHash('sha256').update(new TextEncoder().encode(text)).digest('hex').slice(0, 10)}.json`;
      files.set(path, text);
      return path;
    };
    /* the world's own layers: the rivers (tools/build-geo.mjs), packed by globe/riverpack.ts */
    const world = { rivers: named('world/rivers', JSON.stringify(pack.packRivers(rivers.default))) };
    for (const [id, whole] of Object.entries(list.CARTRIDGES)) {
      const { core, shelves: parts } = shelves.cutCartridge(whole as Record<string, unknown>);
      /* the grounds' list as the page reads it (field3d/manifest.ts): the tie points of each survey (anchors) and the files' checksums
         are for the tools and the tests, never read by the page — they stay out of the first screen (≈ 11 KB) */
      core.grounds = slimGrounds(list.GROUNDS[id]);
      /* …and what only a ground at 1:1 reads waits on the battles' shelf, which every way onto a ground waits for (core/shelves.ts) */
      const gl = (core.grounds as { grounds?: Record<string, unknown>[] } | undefined)?.grounds;
      if (Array.isArray(gl)) {
        const cut = shelves.splitGrounds(gl);
        core.grounds = { ...(core.grounds as object), grounds: cut.core };
        if (Object.keys(cut.parts).length) (parts.battles ??= {}).groundParts = cut.parts;
      }
      /* the epoch (its threads and passages «привело к») is read by «Связи» and the reading room only, both of which wait for every
         shelf: it rides with the grid's shelf, not in the first screen (≈ 19 KB) */
      if (list.EPOCHS[id] !== undefined) (parts.synchrony ??= {}).epoch = list.EPOCHS[id];
      /* the library of sources as two lines, not 400-odd pairs (≈ 6 KB of the first screen; core/load.ts opens it) */
      (core as unknown as { library: unknown }).library = shelves.packLibrary(core.library);
      const put = (name: string, data: unknown): string => named(`era/${id}/${name}`, JSON.stringify(data));
      /* a shelf heavier than one file is written as its pieces, read together (core/shelves.ts pieceShelf, D-55) */
      const filed = (n: string, s: Record<string, unknown>): string | string[] => { const ps = shelves.pieceShelf(s); return ps.length === 1 ? put(n, s) : ps.map((q, k) => put(`${n}-${k + 1}`, q)); };
      eras[id] = { core: put('core', core), shelves: Object.fromEntries(Object.entries(parts).map(([n, s]) => [n, filed(n, s as Record<string, unknown>)])) };
    }
    return { files, manifest: JSON.stringify({ default: list.DEFAULT_CARTRIDGE, routes: list.GROUND_ROUTES, bundles: list.GROUND_BUNDLES, eras, world }) };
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
        // Mirror pack.mjs for local navigation between the globe and its grounds.
        const tex = /^tex\/((?:(?:field|globe|hd)\/)?[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(png|jpg|json|webp))$/.exec(path);
        if (tex) {
          const ext = tex[2]!;
          res.setHeader('content-type', ext === 'json' ? 'application/json' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext));
          try { res.end(readFileSync('../docs/img/relief/' + tex[1])); } catch {
            if (tex[1] === 'field/austerlitz-plan1812.json') res.end('null');
            else { res.statusCode = 404; res.end(); }
          }
          return;
        }
        if (!path.startsWith('era/') && !path.startsWith('world/')) { next(); return; }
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

// D-79. Keep the source images and recordings independently replaceable.
// A single content-addressed payload, read only when this river opens.
function riverMedia():Plugin {
  const directory='./src/field3d/room/confluence/';
  const parts=['skin.webp','valley.mp3','hum.mp3','riverbank.mp3','lapped.mp3','shore.mp3']
    .map(name=>readFileSync(directory+name));
  const source=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));
  let offset=0;
  for(const p of parts){source.set(p,offset);offset+=p.length;}
  const name='river-'+createHash('sha256').update(source).digest('hex').slice(0,10)+'.bin';
  return {
    name:'kyiv-river-media',apply:'build',
    config(){return {define:{__RIVER_MEDIA__:JSON.stringify({name,sizes:parts.map(p=>p.length)})}};},
    buildStart(){this.emitFile({type:'asset',fileName:'assets/'+name,source});},
  };
}

export default defineConfig({
  base: './',
  plugins: [glslTrim, threeShaderIndent, eras(), riverMedia()],
  /* three.js read from its source modules, one class to a module, and not from its build file, which is one module: a part read
     later (the ground, the 1:1 scenes) then brings the classes only it uses (its geometries, curves, the clips' tracks…) and the
     first screen's script keeps only what the first screen draws with (D-47). The same code, the same version. */
  resolve: { alias: [{ find: /^three$/, replacement: 'three/src/Three.js' }] },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    /* small assets in the script (the preview's file limit); the fonts and the pictures (the reading room's portraits) beside it,
       read when shown, never as text inside a part */
    assetsInlineLimit: (file: string) => !file.endsWith('.woff2') && !file.endsWith('.webp'),
    cssCodeSplit: true,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      output: {
        /* everything the first screen runs in one script; a part read later (the ground, «Связи», the questions…) imports from it
           and brings its own styles (cssCodeSplit) */
        codeSplitting: { groups: [{ name: 'index', tags: ['$initial'] },
          /* the classes of three.js that only later parts draw with (resolve.alias above): one part, read with the first of them */
          { name: 'three', test: /node_modules[\\/]three[\\/]src[\\/]/ },
          /* the time machine's 1:1 scenes: the engine (field3d/room, with the scenes' shapes) in one part and every scene's data in
             another, both read when a scene opens; a new scene adds bytes, not a file (the preview artifact holds at most 185) */
          { name: 'timemachine', test: /src[\\/]field3d[\\/]room(?![\\/](shapes[\\/]|(heads|faces)\.generated\.json))/ },
          /* …the shapes of the trees (treekit, leaves, wind) in a small part of their own: a battlefield plants the same trees round a man on
             foot (L-60, field3d/neartrees.ts) without reading the 1:1 scenes' engine */
          { name: 'timetrees', priority: 1, includeDependenciesRecursively: false, test: /src[\\/]field3d[\\/]room[\\/](treekit|leaves|wind)\.ts$/ },
          /* …the skin of the near people's heads (P-16, field3d/room/skin.ts, its two pictures beside it as files) in a small part of its own:
             the globe sends the pictures to the GPU while it waits (main.ts), before a scene opens, without reading the engine */
          { name: 'timeskin', priority: 1, includeDependenciesRecursively: false, test: /src[\\/]field3d[\\/]room[\\/]skin\.ts$/ },
          /* …the detailed heads of the key people (P-11, field3d/room/heads.generated.json) in a part of their own, read with the engine:
             with four heads the engine was 1206 KB on 24 Dec */
          { name: 'timeheads', priority: 1, includeDependenciesRecursively: false, test: /src[\\/]field3d[\\/]room[\\/](heads|faces)\.generated\.json$/ },
          /* …the scenes' own shapes (field3d/room/shapes, one file a scene, merged into the engine's SHAPES when it loads) beside it, in a
             part of their own: read together with the engine, so a scene opens with the same bytes, but neither part outgrows its
             1000 KB (the engine with them was 1014 KB on 24 Dec, D-52) */
          /* The river geometry travels with the other scenes’ shapes (D-78). */
          { name: 'timeshapes', priority: 1, includeDependenciesRecursively: false, test: /src[\\/]field3d[\\/]room[\\/](shapes|confluence)[\\/]/ },
          /* …the scenes of the epoch on show (1789–1815, by the year in the file's name: Fili, Poklonnaya, the Petrovsky Palace,
             Kronstadt, and the next ones of 1812) in a part of their own, so opening one reads ≈ 120 KB, not every era's 480 */
          { name: 'timescenes-1812', test: /src[\\/]data[\\/]eras[\\/]timemachine[\\/](?!index)[^\\/]*-(1789|179\d|180\d|181[0-5])\.ts$/ },
          /* …the scenes of the revolution's road (1867–1916) and of the revolution itself (1917–1922), each period a part: one part
             for every scene but 1812's outgrew its 1000 KB once the revolution had its scenes (D-43) */
          { name: 'timescenes-1905', test: /src[\\/]data[\\/]eras[\\/]timemachine[\\/](?!index)[^\\/]*-(186[7-9]|18[7-9]\d|190\d|191[0-6])\.ts$/ },
          { name: 'timescenes-1917', test: /src[\\/]data[\\/]eras[\\/]timemachine[\\/](?!index)[^\\/]*-(191[7-9]|192[0-2])\.ts$/ },
          { name: 'timescenes', test: /src[\\/]data[\\/]eras[\\/]timemachine[\\/](?!index)(?![^\\/]*-(1789|179\d|180\d|181[0-5]|186[7-9]|18[7-9]\d|19[01]\d|192[0-2])\.ts$)/ },
          /* the small parts read after the first frame (contents, finds, links, pauses, tactics, the scene card, the line of sight, the
             field on the globe, «same day»): one part and one stylesheet instead of fourteen files and four (the preview's file limit) */
          { name: 'parts', test: /src[\\/](ui[\\/](contents|finds|links|pause|tactics|scene)\.ts|ui[\\/]styles[\\/](finds|links|tactics|scene)\.css|core[\\/](finds|links|pauses|fieldpauses|battle|tactics)\.ts|globe[\\/](field|findmarks|tactics)\.ts|field3d[\\/](sight|sceneshot|courier[\\/]door)\.ts|data[\\/]eras[\\/]europe[\\/]sameday\.ts)$/ }] },
      },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    /* a test that builds a whole town (Moscow's 2000 houses, its film) takes seconds, more on a machine shared with others; a test
       that builds every crowd of every scene (tests/throng.test.ts: 25 s here on four cores) took over 30 s on GitHub's two-core
       runner and turned chrono-check red on every push of 24 Dec 07:27–08:11 UTC (D-51): the time a test may take is the runner's,
       and the scenes keep growing */
    testTimeout: 120000,
  },
});

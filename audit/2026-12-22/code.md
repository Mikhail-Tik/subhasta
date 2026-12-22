<!-- Сырые находки агента аудита кода, 22 дек 2026. Сводка и приоритеты — в /AUDIT.md и /BOARD.md. -->

# ChronoGlobe — code health, reliability and performance audit (read-only)

Scope: `chrono/` at branch `claude/Z-2-audit`, HEAD `27e17b5` (22 Dec 2026). Method: reading code, plus read-only checks that write
nothing into the repo: `tsc --noEmit --noUncheckedIndexedAccess` (count only), a grep-based export/orphan scan run from
`/home/claude/audit-tmp`, `gzip -c` sizes of `docs/chrono/assets`, `git grep` / `git log -G` for secrets. No browser, no vitest
run (an earlier run in `/home/claude/audit-run/vitest.log`: 518 passed, 1 skipped, 45 s).

Already fixed by v71.1 `claude/chrono-hardening` and verified in code, so not reported: relief read retried with a 2–30 s backoff
(`main.ts:1227-1245`); context-loss sheet + reload on restore (`main.ts:962-963`); plan/ground/room loads dropped by a generation
token (`main.ts:1146-1225`); the room's env render target disposed (`room/index.ts:742`); ground label occlusion 24/frame
(`view.ts:1276`); single-relink painting (`fabric.ts:462-481`); memoized imports reset on failure (`main.ts:458,580,639,661,720`,
`stage.ts:149`); shelves retried (`core/era.ts:388`).

Counts: 29 findings — 2 P0, 11 P1, 16 P2.

---

### P0 A push to `main` breaks every tab that's already open: lazy chunks and shelves are deleted on each deploy
- evidence: `chrono/tools/pack.mjs:46` `rmSync(join(dir, 'assets'), { recursive: true, force: true });` and `:51`
  `rmSync(join(dir, sub), …)` for `era/` and `world/`. `.github/workflows/pages.yml:6` deploys `docs/` on every push to `main`.
  The open page later loads parts by their old hashed names: `main.ts:1172` `import('./field3d/room')`, `:1191` `import('./field3d/pilot')`,
  `:266/:1207` `import('./field3d/atlasView')`, `data/eras/timemachine/index.ts:9-25` (the `timescenes-<hash>.js` part changes whenever any
  scene changes), and shelves `era/war-1812/<shelf>.<hash>.json` through `ix.need`.
- why it matters: several agent threads and the main chat merge to `main` throughout the day. If the investor's tab was opened before
  the latest deploy, the next 1:1 scene, ground, «Связи», questions or room part asks for a file that is gone. The 404 then shows
  as «Земля не загрузилась. Проверьте соединение.» (`main.ts:1222`) or «Связи не загрузились…», and only a reload fixes it.
- fix: (1) In `pack.mjs`, stop deleting old hashed files. Copy the new ones beside them and remove only files older than about 14 days
  (the names are content hashes, so nothing collides). (2) Stamp the build: write a `build.json` with the source hash and have `index.html`
  name it. If any dynamic `import()` or shelf fetch fails, re-read `build.json`; when it differs, show «Вышла новая версия — обновить» rather
  than a connection error. (3) Freeze merges to `main` for the 2 hours before a demo.
- accept: load the site, deploy a build that changes `timescenes`, then open a 1:1 scene in the old tab without reloading. It opens.
  Repeat with the old files removed: the tab offers the reload line instead of the connection error.

### P0 A 1:1 scene or the Paris pilot that throws while mounting leaves a black page with the error message hidden
- evidence: `field3d/room/index.ts:76-87` changes shared state before any building and nothing undoes it if a later step throws:
  ```
  const canvas = renderer.domElement, home = canvas.parentElement!;
  home.hidden = home.inert = true; … renderer.shadowMap.enabled = true; … host.append(canvas);
  ```
  `pilot/index.ts:71-82` does the same. `main.ts:1186` `paris = mountRoom(…)` runs inside `try`, and the catch at `:1217-1222` writes
  `shell.wait(...)` into the shell root, which is the `home` just hidden. `showGlobe()` → `unmountParis()` returns early because
  `paris` is null (`main.ts:1110`), so the globe's root stays `hidden`/`inert` and the canvas stays in the orphan room host. The page title
  also stays the scene's.
- not covered by tests: `tests/sandbox.test.ts:133-157` checks each scene's data and shapes, but nothing runs `buildFabric`, `buildOutdoors`,
  `buildPeople` or `buildSkyline` on every registered scene. Only the baroque sample's fabric is built (`tests/baroque.test.ts:34`).
- fix: in `mountRoom` and `mountParis`, wrap everything after the first DOM or renderer change in `try { … } catch (e) { restore(); throw e; }`.
  `restore` is the second half of `dispose()`: shadow map state, canvas class and attributes, `home.prepend(canvas)`, `home.hidden = home.inert
  = false`, `host.remove()`, `document.title`. In `switchTo`'s catch, call `unmountParis()` and `showGlobe()` before `shell.wait`. Add a node
  test that runs `buildFabric(scene.fabric, true, scene.view ?? 'city')`, `buildOutdoors(scene)`, `buildPeople(scene.people ?? [])` and
  `buildSkyline(scene.skyline ?? [])` for every `ROOM_SCENES` entry, then calls their `dispose()`.
- accept: a test scene whose fabric has a bad part (for example `size: [NaN, 1, 1]`) opened from the globe shows the message over a working
  globe, and «Глобус» works with no reload. The new per-scene build test is green for all 17 scenes.

### P1 (owner-accepted) The password gate protects only the Pages URL: every file is readable in plain text in the public repo
- evidence: `.github/workflows/pages.yml:28-29` says it outright: «Pages publishes only from a public repository … so the plain files in this
  repository are public: the password guards the published site, not the source». `docs/chrono/index.html`, `docs/chrono/assets/*.js`,
  `docs/chrono/era/war-1812/*.json`, `docs/img/relief/**` (543 MB) are all committed unencrypted and can be read through the GitHub
  UI or raw links, or cloned and run locally. A note on hardening the gate itself is kept out of the public repo (given in the thread).
- secrets: no tokens or keys found in tracked files or history (`git grep` for `ghp_|github_pat_|sk-|sk-ant-|AKIA|xox?-|AIza|PRIVATE KEY`, and
  `git log -G` over 729 commits, `docs/` excluded). `SITE_PASSWORD` appears only as a placeholder (`lock_site.js:4`).
- fix: none needed if the trade-off stands (it's the owner's decision per the channel notes). If the content has to stay private before
  the demo, there are two ways: a private repo with Pages on a paid plan, or a deploy-only build where CI builds `docs/` from a private source
  and pushes only the encrypted output.
- accept: opening `https://github.com/<owner>/subhasta/blob/main/docs/chrono/index.html` or its raw URL no longer shows usable content.

### P1 Ground labels and the battle plan rebuild their whole SVG with `innerHTML` on every frame the camera or clock moves
- evidence: `field3d/view.ts:1341-1374` builds every unit, HQ, place and suite label as a string of pixel coordinates, then
  `if (this.markup !== markup) this.marks.innerHTML = this.markup = markup;` The string changes on every moving frame, so the browser parses,
  styles and lays out hundreds of SVG nodes each time. `globe/field.ts:252` does the same for the plan: `if (svg !== this.shown) { this.element.innerHTML = svg; … }`.
  The dock's `MutationObserver` watches the same subtree (`ui/dock.ts:115-121`, `childList: true, subtree: true`), so each frame also queues a
  record that holds every removed node. Also per frame: `view.ts:1356` `[...b.hq].sort(...)`. Hover state is lost on every rebuild.
- fix: keep one keyed pool of `<g>` and `<text>` elements (Map `data-k` → element). Each frame, set only `transform` or `x/y`, and add or remove
  only the keys that appear or disappear. Sort `b.hq` once per battle. Point the dock observer at the dock's own containers, or disconnect it
  while the ground is open.
- accept: Chrome Performance, 10 s of Borodino's film on the ground at 1920×1080. "Parse HTML" and "Recalculate Style" go from every frame
  to near zero, and main-thread time per frame drops (record both numbers before and after).

### P1 The ground and 1:1 scenes render every frame forever, uncapped on 120 Hz panels
- evidence: `field3d/view.ts:715-727`: `frame()` renders whenever `gate.ready()`, with no idle check (STATE v71.1 lists «an idle gate for
  the ground» as not done). `field3d/room/index.ts:673` skips a frame only when there are no `people`, but 16 of the 17 registered scenes declare
  `people` (`grep people: src/data/eras/timemachine/*.ts`), so they never rest. Nothing limits the rate to 60 fps, so a 120 Hz MacBook Pro
  draws 120 fps. `Resolution.sample` (`shared/quality.ts:55-58`) treats ≤ 17 ms as fast and never lowers the scale there.
- risk: GPU at 100 % for the whole demo. On a laptop that means fans and thermal throttling after a few minutes, which shows up as
  stutter late in the pitch.
- fix: (a) limit to 60 fps by skipping a tick when `now - lastDrawn < 15.5 ms` in `tick` (`main.ts:966`). (b) An ambient tier: with no input
  for 3 s, nothing moving and only ambient motion (people, smoke, water), draw every second tick (30 fps). Wind and drill keep their time
  because they run on the accumulated clock. (c) Draw nothing while a sheet covers more than 60 % of the screen.
- accept: macOS Activity Monitor «GPU %» or Chrome `about:tracing` GPU time for 2 minutes in the lab 1752 and on Borodino's ground at rest
  is about half of today's. Frames while walking are unchanged.

### P1 VRAM at "sharp" desktop resolution: MSAA half-float targets and an antialiased canvas, with the globe's targets kept → context-loss risk on iGPU laptops
- evidence: `shared/quality.ts:31` `DESKTOP_SHARP = { ratio: 1.25, pixels: 3_700_000 }`. `globe/stage.ts:124` `antialias: true` gives the
  canvas a 4× multisampled framebuffer. `field3d/post.ts:104-105` makes the scene target `HalfFloatType … samples: 4` at the full drawing size.
  `room/index.ts:243` makes the hand-focus target `HalfFloatType, samples: 4`, created on first «В руки» and kept until leaving. The globe's
  `whole`/`high`/`fine` targets (`earth.ts:150-166`, about 90 MB) stay allocated while a ground or room is open.
- estimate (my arithmetic, not measured): at 2560×1440 about 3.7 Mpx. Post target ≈ 3.7M×(8 B×4 + 4 B×4) + resolve ≈ 207 MB. Canvas
  MSAA ≈ 130 MB. Globe ≈ 90 MB. In total more than 430 MB before terrain, shadows, crowds and textures. That is fine on a discrete GPU but
  a real risk of `webglcontextlost` on an 8 GB Intel or Apple-M1 MacBook Air driving an external 1440p screen.
- fix: create the renderer with `antialias: false` while a post-processed engine draws (the post target already has MSAA). The globe could
  use FXAA, or recreate the renderer only for the globe. Alternatively, lower the post target to `samples: 2` above 2.5 Mpx. Release the
  earth's `high`/`fine` targets when a ground or room opens and rebuild them lazily on return; they rebake from tiles.
- accept: `renderer.info.memory` plus the Chrome GPU process memory (Task Manager) on the demo laptop at 2560×1440 on Borodino's ground:
  under 300 MB of GPU memory, and no context loss in a 30-minute walk.

### P1 One network blip degrades the session for good: failures are cached and never retried
- evidence:
  - `globe/earth.ts:318` `}, () => { this.fineList = new Set(); });`. A failed `fine.json` switches off levels 2–6 for the whole
    session (`fineAsked` stays true, `:271`). A non-OK response does the same (`r.ok ? r.json() : null`).
  - `earth.ts:335` `t.failed = true` for a level-1 tile, and nothing ever clears it.
  - `core/pictures.ts:38` `… .then(sane).catch(() => null);` is stored in `asked`, so «Картины главы» stays empty until a reload.
  - `core/scenes.ts:46,55` `read` settles once with the first result, even `null`, so `scenesRead()` (timeline marks, person card, figures)
    never sees the file a later retry brings.
  - `field3d/room/surfaces.ts:21` sets only `w.onmessage`. With no `onerror`, a worker that throws leaves `pending` for that key forever, and the
    material stays unpainted in every later scene too.
  - `earth.ts:51` `TextureLoader().loadAsync` has no timeout. A stalled request keeps `t.reading = true` forever.
- fix: one small `retryable(fetcher, {tries: 3, backoff: 2s→30s, timeoutMs: 15000})` helper used by all of these. Store a `retryAt`, not
  `failed`. For workers, add `w.onerror = w.onmessageerror = () => settleAllPending(null)` and `try/catch` in `texworker.ts` that posts `{none:true}`.
- accept: a unit test with a fetch that fails once and then succeeds. `askList`, `loadPictures`, `loadScenes`/`scenesRead` and level-1 tiles
  recover on the next ask. Manual: block `fine.json` for 5 s in DevTools at start-up; the near globe still sharpens once the request is
  unblocked.

### P1 Race: two scenes opened before the scene parts arrive leak the first scene's figures into the ground
- evidence: `main.ts:360-393` `startScene` checks only `if (ground !== g || …) return;` after
  `Promise.all([import('./field3d/scene'), import('./ui/scene')])`. Then `:389` `sceneNow = { rec, stage: st, panel: new Panel(shell.element, …) }`
  overwrites the earlier value without disposing it. `new Stage3(...)` adds its group to the ground scene (`field3d/scene.ts:465`
  `w.scene.add(this.group)`) and `Panel` appends to the shell (`ui/scene.ts:124`). `openScene` (`:397-405`) has a token, but `startScene`
  does not use it.
- fix: capture `const want = sceneAsk` (or a dedicated counter) in `startScene` and return if it changed when the import resolves. Before
  assigning, `if (sceneNow) closeScene()`.
- accept: with an empty cache (first time), call `__chrono.openScene(a)` and immediately `__chrono.openScene(b)` on the same ground. After
  settle there is one `.cg-sc` panel, and the ground scene has one scene group (`__chrono.ground().world.scene.children` count is the same as
  after opening only `b`).

### P1 `history.replaceState` in the 1:1 scene and the pilot isn't guarded; where it throws, every action is half-applied
- evidence: `field3d/room/index.ts:419` `if (location.hash !== hash) history.replaceState(null, '', hash);` sits inside `commit()`, before the
  space flight, `light()` and `ui.show` (`:420-429`). `field3d/pilot/index.ts:119` has the same call. `main.ts:132` deliberately guards the
  same call («a frame that refuses: the link stays as it was»), which is the preview artifact's frame. Safari also throws `SecurityError`
  after 100 calls in 30 s.
- fix: a shared `safeReplace(hash)` with `try/catch`, used in all three places (and `ui/room.ts:282` already does this).
- accept: in a sandboxed iframe that blocks history, or with `history.replaceState` stubbed to throw, taking a thing, changing the hour
  and changing space still update the scene.

### P1 The deployed ChronoGlobe is a committed build, not built from the commit; nothing checks they match
- evidence: `pages.yml` runs only `node tools/lock_site.js docs` and uploads `docs/`. It never builds `chrono/`. `docs/chrono/index.html` and
  `assets/` are whatever the last agent packed (`tools/pack.mjs:65-66`), with no source hash or version written anywhere.
- risk: a source change merged without a re-pack deploys stale code. A pack made from a dirty or unmerged tree deploys code that is in no
  commit. Parallel threads that each pack conflict on hashed file names in `docs/chrono/assets`.
- fix: in `pages.yml`, before locking, add `cd chrono && npm ci && npm run build && node tools/pack.mjs` and stop committing
  `docs/chrono/assets|era|world`. If CI building is not wanted, add a guard step that rebuilds and fails when `git diff --exit-code docs/chrono` is
  non-empty. Either way, have `pack.mjs` write the commit SHA into `docs/chrono/index.html` (`<meta name="build" content="…">`) and show it in
  «О проекте».
- accept: a PR that changes `src/` without re-packing either deploys the new code (CI build) or fails the guard. The live page's
  `meta[name=build]` equals `git rev-parse HEAD` of the deployed commit.

### P1 Bundle headroom is nearly gone: first screen at its budget, the scenes' part at 2/3 of its limit and growing ~42 KB a scene
- evidence (raw bytes, `docs/chrono`): `assets/index-*.js` 843 KB (gz 234 KB) + `era/war-1812/core.*.json` 438 KB + `index-*.css` 98 KB +
  `world/rivers.*.json` 75 KB + page 2 KB ≈ 1 456 KB before the first-screen fonts. The budget is `firstKb: 1500` (`tools/measure.mjs:32`).
  `timescenes-*.js` is 667 KB (gz 198 KB) against `partKb: 1000`. `vite.config.ts:108` puts every scene's data in that one part, so opening
  any 1:1 scene downloads all 17 scenes (667 KB) plus the engine (`timemachine-*.js`, 370 KB). With the planned new events (Baptism of Rus,
  Erebuni, Crucifixion) the part limit is about 8 scenes away. `reading-*.js` is 430 KB but gzips only to 316 KB: it is 6 base64 webp portraits,
  because `vite.config.ts:96` `assetsInlineLimit: (file) => !file.endsWith('.woff2')` inlines every image, including `?url` imports
  (`data/eras/europe/reading.ts:4-9`).
- fix: split `timescenes` into 2–3 groups by era or region (each still one file; the preview limit is 185 files and the scene count is the
  constraint). Better, emit each scene's data as JSON under `era/scenes/<id>.<hash>.json`, read by `ROOM_SCENES[id]` with fetch: 17 files on
  the site, 1 per scene in the artifact. Keep portraits as files on the site and inline them only for the artifact build. Move
  `core.json` fields not needed for the first frame (methodNotes, sources text, quizLabels) onto a shelf.
- accept: `node tools/measure.mjs` shows «first screen ≤ 1350 KB» and «heaviest part ≤ 700 KB». Opening one 1:1 scene transfers under 500 KB
  of JS and data.

### P1 The budgets and leak checks aren't actually enforced, and the tools test the plain site, not the one investors see
- evidence: `package.json` `"check": "tsc --noEmit && vitest run && npm run pack && node tools/measure.mjs"`. STATE v71.1 says
  `measure.mjs` «takes ≈ 40 min in software GL here and was cut off». Both tools launch with `--use-gl=swiftshader` only
  (`measure.mjs:54`, `demo-walk.mjs:37`). Neither checks for leaks: no `renderer.info.memory`, `performance.memory` or listener counts
  (`grep memory tools/*.mjs` finds only `info.render`). Both serve `../docs` unencrypted (`demo-walk.mjs:23-31`), so the service-worker path
  that real visitors use (`tools/lock_site.js:80-175`: decrypt, range requests, `within(fetch, 60000)`) is never exercised.
- fix: (1) a `measure.mjs --quick` that opens 6 views at 960×540 and checks only draw calls (≤ 120) and page errors, under 3 minutes in
  software GL, and is what `npm run check` runs. (2) In `demo-walk.mjs`, after each «back to globe», record `__chrono.stage.renderer.info.memory`
  (geometries, textures) and `performance.memory.usedJSHeapSize` after `gc()` (launch with `--js-flags=--expose-gc`). Fail on growth over
  5 % across three loops. (3) `demo-walk.mjs --locked`: run `lock_site.js` into a temp copy with a test password, type it into the gate, and walk
  through the SW.
- accept: `npm run check` finishes in under 5 minutes here and fails when a test view exceeds 120 calls. A deliberate leak (skip
  `fabric.dispose()`) fails the walk. The locked walk passes 13/13.

### P1 Each deploy re-encrypts every file with a fresh IV, and the service worker fetches with `no-cache`: the live site re-downloads everything
- evidence: `tools/lock_site.js:74` `const iv = webcrypto.getRandomValues(new Uint8Array(12)); // never the same IV twice` runs on every
  file at every deploy, so all 4 007 files (543 MB) get new bytes and new ETags each push. The service worker, `:154`
  `fetch(url.href, { credentials: 'same-origin', cache: 'no-cache' })`, revalidates every request, and `:151` returns `'Cache-Control': 'no-store'`.
  With many pushes a day, a returning visitor re-downloads every relief tile, ground grid and chunk they touch, and each tile also waits on a
  round trip and decryption in the worker. The local tools never see this.
- fix: a deterministic content-bound IV, `iv = HMAC-SHA256(key, path + sha256(plaintext))[0..12]`. Unchanged files keep identical
  ciphertext and ETag, and different plaintexts never share an IV. In the SW, use the default cache mode for hashed or immutable paths
  (`/assets/`, `/era/`, `/img/relief/globe/`) and keep `no-cache` only for `.html`/`site.bin`.
- accept: two deploys with no content change produce byte-identical `.jpg`/`.js` files (`sha256sum`). On the live site, a second visit
  after a deploy shows `(disk cache)` or `304` for tiles in DevTools Network.

### P2 The relief: every tile bake regenerates the 4096×2048 mip chain, outside the frame
- evidence: `globe/earth.ts:155` `this.high = this.target(4096, 2048, true)` with `generateMipmaps: mips` (`:372`). Each `bake`/`clear` is a
  `r.render(...)` into that target (`:403`), and three.js regenerates the whole mip chain after every render into a mip-mapped target. `tryBake`
  runs from the image promise (`:332`), outside `requestAnimationFrame`, so several tiles arriving together each trigger a full
  regeneration between two frames. `:403` also allocates `new THREE.Camera()` per bake.
- fix: queue loaded tiles and bake at most 2 per `update()`. Set `this.high.texture.mipmapsAutoUpdate = false` (three 0.187 checks it in
  `WebGLTextures.updateRenderTargetMipmap`, `node_modules/three/src/renderers/webgl/WebGLTextures.js:2322`). Once per frame, if anything was
  baked, turn it on for the last bake only. Reuse one camera.
- accept: Performance trace of a dive from 6 000 km to Borodino. GPU frame time spikes during tile arrival drop (record the max before
  and after), and no frame over 33 ms on the demo laptop.

### P2 Allocations in per-frame hot paths
- evidence: `globe/earth.ts:266` `new Set`/`new Map` per frame; `:281` `vecToLl([this.v.x, …])` plus a template-string key per ray
  (187 rays); `:212` and `:235` spread and sort `this.tiles` every frame. `field3d/room/index.ts:621`
  `people.update(…, new Set(…data.spaces.filter(…).map(…)))` every frame; `:626-640` 8–10 `new Vector3/Quaternion/Euler` and
  `.clone()` while a thing is in hand; `:663` `new THREE.Vector3(0,0,-1)` when sound is on; `:666` `sunLocal(...)` recomputed each frame for a
  fixed hour; `:689` `new THREE.Vector2()`. `field3d/view.ts:781` `unitsAt(...)` and `:1356` `[...b.hq].sort`. `ui/entry.ts:54`
  `[...ix.fields.values()].find` every globe frame.
- fix: module-level scratch objects (`_q`, `_e`, `_v1.._v4`), a cached `Set` of outdoor spaces per `state.space`, the sun cached by
  `(date, hour)`, numeric tile keys (`k*1e6 + c*1e3 + r`) in `inView`, and battle-level precomputation of `hq` order and the
  chapter → field map.
- accept: Chrome Memory "Allocation sampling" over 10 s holding a thing in the lab, and over 10 s of film on the globe. Allocation rate falls,
  with no minor GC more than once every 2 s (record before and after).

### P2 Layout is forced in the middle of a frame
- evidence: `main.ts:717` at every chapter change in `roomFollows` (called from `tick`, `:993`) runs
  `stage.setPins(...); stage.measureLabels();`, which is `getBoundingClientRect` on every label, pin, figure and spot (`stage.ts:242`) after the
  frame's style writes. Also `globe/labels.ts:60` `this.measure()` on each key-place change; `field3d/room/ui.ts:350-353` reads 5 rects every
  15 frames after the previous frame's transforms; `ui/timeline.ts:195` writes `style.width`/`style.left` (layout properties) on every
  playing frame.
- fix: measure once after fonts and on resize; mark labels dirty when their text changes and measure in a `requestIdleCallback`. For the
  timeline, use `transform: scaleX()`/`translateX()`. Read the room shields in a `ResizeObserver` rather than polling.
- accept: a Performance trace of the film crossing a chapter boundary shows no "Forced reflow" warning in `tick`.

### P2 The 1:1 scene writes 10 `data-*` attributes on the canvas every frame
- evidence: `field3d/room/index.ts:720-730` `ds.frame = String(++frame); ds.calls = …; ds.maxCalls = …; ds.triangles = …; ds.view = …;
  ds.moving = …; ds.flying = …; ds.arriving = …; ds.hand = …; ds.painted = …` on every rendered frame (the pilot does the same, `pilot/index.ts:219`). These exist
  for the tools.
- fix: write them only when `window.__chrono` is being read, or every 30th frame, or behind `localStorage['cg-probe']`. The tools can read
  `__chrono.standalone.stats` instead.
- accept: Performance "Recalculate Style" in the room at rest walking drops. `demo-walk` still passes.

### P2 Errors after boot are only logged and every failure says «проверьте соединение»; deep links run against a globe that failed
- evidence: there is no `unhandledrejection` or `error` listener anywhere (`grep` is empty). Callbacks that can throw sit on promises that never
  reject or have no catch: `main.ts:399` (`loadScenes(...).then(...)` calls `enterField`, which can throw «the plan is not in yet», `stage.ts:158`),
  `:1285` (`ensureGlobe().then(...)` resolves even after a failure, because the catch at `:1239-1244` returns undefined, so deep links open
  on a failed globe and are not re-applied after the retry succeeds). Messages blame the network even for code errors: `main.ts:314`, `:1222`. The plan meta from a file is cast without a check (`field3d/plan1812.ts:145,148` `as unknown as PlanMeta`), and its
  fields are read in `view.ts:383` (`m.scan.read_url`, `m.tie.method`…).
- fix: one `window.addEventListener('unhandledrejection'|'error')` that logs and shows a non-blocking line («Что-то пошло не так — …»), plus a
  counter `__chrono.errors` that the tools assert to be 0. Make `ensureGlobe()` reject (or return a status) and re-run `openAddress()` once the
  retry succeeds. Separate network errors (`TypeError` from fetch, HTTP status) from code errors in the messages. Validate `PlanMeta` with the
  zod schema already in devDeps, or with a hand check.
- accept: forcing `stage.setBattle` to throw once in a scene link shows the generic line rather than a stuck status. `#film-borodino` with
  `globe/0.jpg` blocked for 3 s opens the film once the relief arrives.

### P2 Fetches without a timeout can leave the loader or a status line up forever
- evidence: `main.ts:1324` `fetch(path)` for the core and rivers; `field3d/view.ts:307-310` ground files (abortable, but no deadline);
  `earth.ts:51` tiles. A stalled TCP connection on venue Wi-Fi shows the loading bar or «Поднимается земля 1:1…» indefinitely. Chrome gives up
  after about 300 s.
- fix: `AbortSignal.any([lifetime.signal, AbortSignal.timeout(20000)])` on these fetches, then the existing retry or message paths.
- accept: with DevTools throttling «Offline» toggled mid-request, a message appears within 20 s and a retry recovers.

### P2 Module caches without a bound
- evidence: `field3d/room/fabric.ts:144` `const shapes = new Map<string, {pos, nor}>()` is keyed by kind and exact size and never cleared, so it
  holds the geometry of every distinct part of every scene visited. `field3d/room/surfaces.ts:10,28` keeps one size per material: 36
  materials (`types/sandbox.ts:136-143`) × 8 MB at High (1024 px) ≈ 288 MB of JS heap, or ≈ 72 MB at the default 512.
  `field3d/room/ui.ts:175` `new ResizeObserver(...)` is never disconnected.
- fix: an LRU on `shapes` (for example 4 000 entries) cleared on scene dispose if hits are rare across scenes. A byte cap on `surfaces`
  (about 64 MB) with LRU eviction. `disconnect()` the observer on `signal` abort.
- accept: `performance.memory.usedJSHeapSize` after `gc()` across a walk of all 17 scenes at High stays under a fixed ceiling, for example
  350 MB (record today's number first).

### P2 A failed scene-part import leaves the ground paused with no message
- evidence: `main.ts:365` `g.hold();` (rate 0, `view.ts:1802`) happens before the import, and the rejection at `:393` only does
  `console.error(e)`.
- fix: on rejection, call `g.setRate(previousRate)` (or just not hold until the import resolves) and `shell.wait('Сцена не загрузилась…')`.
- accept: blocking `scene-*.js` and opening a ground scene shows the line, and the ground's clock keeps running.

### P2 `noUncheckedIndexedAccess` is off although the code is written for it: ~2 000 `!` that check nothing
- evidence: `chrono/tsconfig.json` has no `noUncheckedIndexedAccess` (`tsc --showConfig`). About 2 000 non-null assertions
  (`grep -roE '[\w)\]]!(\.|\)|,|;|\]| )'`), most of them `arr[i]!` and `uniforms.x!`, are therefore no-ops. Newer code no longer adds them:
  enabling the flag gives 289 errors, mostly in `field3d/pilot/fortress.ts` (60), `shared/procession.ts` (43), `pilot/cathedral.ts` (37),
  `room/baroque.ts` (18), `core/pictures.ts` (9) and `ui/europe.ts:259` (`readings[here.id].sections` on a missing id throws into a catch that
  says «Архив недоступен»). There are no `as any` and no `@ts-ignore`, and 6 `as unknown as` (the two in `plan1812.ts` are risky; see above).
- fix: turn the flag on and fix the 289 sites (mostly mechanical). Keep the `!` where the invariant is real.
- accept: `tsc --noEmit` is clean with the flag in `tsconfig.json`.

### P2 Tests: wall-clock asserts, heavy work at collection, and blind spots
- evidence: `tests/city.test.ts:36-42` asserts `Date.now()` < 15 000 ms around building Moscow, and does the build at `describe` collection
  time, not in `it`. `tests/textures.test.ts:25-27` and `tests/architecture.test.ts:170-172` assert `performance.now()` < 2 500 ms. With 48
  workers (`vitest.log`: «48 workers spawned») on a shared machine, these can flake. Untested: `room/index.ts` mount and dispose, `shared/frameGate.ts`,
  `globe/stage.ts`, `globe/labels.ts`, `main.ts` routing beyond `hardening.test.ts`, the per-scene build (P0 above), and every DOM module
  (`environment: 'node'`, `vite.config.ts:117`). `tests/scene-file.test.ts:9` is always skipped unless `SCENE` is set (by design), and
  `tests/template.test.ts:17` is skipped without python3. There is no `.only` or `.todo`.
- fix: move timing checks to a `bench` project or loosen them to 3× and log; build Moscow inside `beforeAll`. Add a `happy-dom` project for
  `Labels.update` (no layout calls when nothing changes) and for a mount/dispose cycle of the room engine with a stub renderer that counts
  `dispose()` and listener add/remove.
- accept: `vitest run --pool=threads --maxWorkers=48` green 20 times in a row. The new dispose test fails if one `dispose()` line in
  `room/index.ts:732-762` is removed.

### P2 Choices saved on the demo machine change the demo
- evidence: `field3d/shared/quality.ts:12` keeps `cg-ground-quality` in localStorage (a rehearsal on «Lite» stays Lite). `:24`
  `cg-fixed-resolution` pins the full resolution regardless of pace. `ui/pause.ts:50,104` `chrono.pauses.off` turns off the questions between
  scenes for good. `ui/finds.ts:63` keeps the finds already found, and `ui/fold.ts:14` the folded panels.
- fix: a `?fresh` (or `#…~fresh`) switch that clears the `cg-*`/`chrono.*` keys, a line in «О проекте» listing the active overrides, and an
  item in the pre-show checklist.
- accept: `?fresh` restores Auto quality, the questions on and finds at 0.

### P2 Debug hooks ship to production
- evidence: `main.ts:1313` `window.__chrono = { ix, clock, stage, seek, field: enterField, openGround, closeGround, minutes, … }` (used by the
  tools on purpose; no secrets, but the full state is exposed and mutable). `main.ts:1328` `#bench` loads every shelf and the soldiers'
  test bench in the production build. `field3d/bench.ts:345` `window.__bench`.
- fix: keep `__chrono` but freeze it (`Object.freeze`) and expose mutators only under `import.meta.env.DEV || localStorage['cg-probe']`.
  Gate `#bench` on `import.meta.env.DEV` (and drop `bench-*.js`/`.css` from `docs/`).
- accept: the production build has no `bench-*` asset, and `#bench` shows the film.

### P2 Determinism: ambient motion runs on accumulated wall-clock time, not on `t`
- evidence: `field3d/view.ts:727` `this.drill += dt`; `room/index.ts:603` `if (!paused) seconds += dt;` (people, water, smoke, flicker);
  `globe/earth.ts:178` tile fades on `performance.now()`. The film's `t` is deterministic, but a screenshot of a 1:1 scene or the ground can't
  be reproduced, and «seek == play» holds only for the film (`__chrono.seek` pumps `clock.update` 200× but not the stage's camera spring,
  `main.ts:1313`).
- fix: give the room and ground a settable ambient clock (`__chrono.standalone.at(seconds)`) so tests and screenshots set it. Document the
  ambient exception in CLAUDE.md §10.
- accept: two screenshots of the lab 1752 at `at(12.5)`, taken from different paths, are pixel-identical in software GL.

### P2 Dead code and leftovers
- evidence: `globe/earth.ts:42` `export function closeTiles` is used nowhere in TS (only a Python comment in `tools/globe_tiles.py:60`
  names it). `globe/earth.ts:171` `void theatre;`: the `theatre` parameter of `build()` (`:142`) and `Stage.theatre` are unused leftovers.
  `types/chronoglobe.ts:910,924` `PersonalAtlasEntry`/`PersonalAtlas` are unused. The scan (`/home/claude/audit-tmp/unused.txt`) finds 187
  more exports used only inside their own file, mostly schema types. There are no orphan source files and no `console.log`/`debugger`.
- fix: delete `closeTiles` (or move it to a tools-shared module with a test), drop the `theatre` parameter, remove `PersonalAtlas*`, and run
  `knip` in CI from a temp directory.
- accept: `tsc` clean; `knip --production` reports 0 unused files and exports beyond an agreed allow-list.

### P2 Repo and site size: 543 MB of `docs/` against Pages' 1 GB site limit; duplicated field data
- evidence: `du -sh docs` = 543 MB (506 MB `img/`), `.git` = 611 MB, 4 007 files deployed and re-encrypted per push. GitHub Pages
  limits a published site to 1 GB, and the museum-image harvest is adding files. Every agent thread clones the whole repo.
  `tools/pack.mjs:92-99` writes `<ground>-data.json` (1.3 MB total) but leaves the separate `-plan1812/-streams/-life.json` (another 1.3 MB)
  in `docs/img/relief/field`, so both are deployed.
- fix: a size guard in `pages.yml` (fail at 900 MB), JPEG/WebP at q≈80 for museum images with a 2000 px cap (already the rule in
  `tests/pictures.test.ts`), and Git LFS or a separate asset repo for `docs/img`. Delete the merged-away field files after merging, or exclude
  them from the deploy.
- accept: `du -sh docs` in CI is logged and under the guard. The deployed `field/` has no `-plan1812.json` beside a `-data.json`.

### P2 A guest's full name is published in the public workflow and script comments
- evidence: `.github/workflows/pages.yml:35` and `tools/lock_site.js` (header, «Current guest: …») name the person granted guest access.
- fix: describe the guest door generically («one guest password per line») and keep the names out of the public repo.
- accept: `git grep` for the guest's name finds nothing in tracked files (history still has it; rewriting history is the owner's call).

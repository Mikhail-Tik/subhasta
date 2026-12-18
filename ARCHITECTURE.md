# Subhasta — architecture

Written 5 October 2026 against the working tree of that evening (`src/app.js` 500 lines, `build/rostrum.html` 1,639,649 bytes, git commit `8ae951c` "Subhasta v14 baseline"). Line numbers are given as orientation and will drift; function and constant names are the stable handles. Where something could not be verified from the code it is marked *(unverified)*.

Contents: 1 Shape of the system · 2 Build pipeline · 3 Runtime · 4 Data model · 5 Invariants and tooling · 6 Publish model and the scheduled refresh · 7 How to add things · 8 Known limitations and risks.

---

## 1. Shape of the system

Subhasta is one HTML document. `build.py` pastes a stylesheet (four files), thirteen data files, a JSON array of 771 provenance records, one application IIFE (with eight engines pasted inside it) and one Reel IIFE into the slots of `src/page.html`. The result is published as a Claude artifact; the artifact also carries 117 pictures (full size and thumbnail) and, under `src/`, the whole repository tree except its outputs and inputs that can be refetched (§6), so a fresh session can rebuild, lint, test and republish without this machine. Locally the tree is a git repository (`main`, no remote).

Three layers, three scopes:

| Layer | Files | Scope in the built page |
|---|---|---|
| Data | `src/data_houses.js`, `data_market.js`, `data_more.js`, `data_people.js`, `data_reel.js`, `data_under.js`, `data_pulse.js`, `data_atlas.js`, `data_world.js`, `data_flows.js`, `data_globe.js`, `data_circle.js`, `data_bench.js`; `const NGA` (injected JSON) | **page**: plain script-level `const` globals, visible to every script |
| Application | `src/app.js` with `under.js`, `pulse.js`, `atlas.js`, `clinic.js`, `globe.js`, `circle.js`, `lab.js`, `lab_prov.js`, `lab_hands.js` pasted at its placeholders | **app**: one IIFE block scope shared by the ten files |
| Reel | `src/reel.js` | **reel**: its own IIFE; reaches the app only through `window.__S`, exposes `window.__REEL` |

There is no module system: a name declared at the top of any data file is a global; a name declared at the top of `app.js` or of a pasted engine is visible to all nine app files and to nothing else. `tools/globals.py` maps the result (371 top-level declarations, 0 fatal collisions, five cross-IIFE name duplicates: `$`, `$$`, `esc`, which the Reel's header declares as deliberate copies, and `perf`, `show`, two unrelated functions of the same name).

Rendering is string templating: every view and dossier builds an HTML string with template literals (`esc()` on all data), assigns it to `innerHTML`, then binds behaviour by `data-*` attributes (`bindLinks`, `bindTips`, `bindLightbox`, `bindUnderLinks`, `bindAtlasLinks`, `bindLensButtons`, `bindCopies`, `bindWatch`). Charts are hand-built inline SVG strings (`groupedBars`, `hbars`, `spark`, `treemap`/`squarify`, `pricePath`, `sankeySVG`, `ringSVG`, `lineArea`, `stackedShares`, `worldSVG`, `miniWorld`); every focusable chart mark carries the tooltip text as `aria-label` (`tipText`). No library is loaded at runtime; the only external resources are the Google Fonts stylesheet in `page.html` and the same-artifact `img/` files.

---

## 2. Build pipeline

`python3 build.py` (standard library, plus Node for the counts) assembles `src/page.html` by `str.replace` and refuses to write when anything is off. Since October 2026 the data order ends with four more files — `data_flows.js`, `data_globe.js`, `data_circle.js`, `data_bench.js` (placeholders `/*__DATA_FLOWS__*/`, `/*__DATA_GLOBE__*/`, `/*__DATA_CIRCLE__*/`, `/*__DATA_BENCH__*/` after `/*__DATA_WORLD__*/`) — app.js carries four more engine placeholders after `/*__CLINIC__*/` (`/*__GLOBE__*/` ← `src/globe.js`, `/*__CIRCLE__*/` ← `src/circle.js`, `/*__LAB__*/` ← `src/lab.js`, `/*__LABPROV__*/` ← `src/lab_prov.js`, `/*__LABHANDS__*/` ← `src/lab_hands.js`), and `style.css` is followed by `globe.css`, `circle.css` and `lab.css` inside the same `<style>`; §9 and §10 describe these layers. The diagram shows the original twelve inputs:

```
 src/style.css ───────────────────────────────────────────────┐
 src/data_houses.js ──────────────────────────────────────┐   │
 src/data_market.js ────────────────────────────────────┐ │   │
 src/data_more.js ────────────────────────────────────┐ │ │   │
 src/data_people.js ────────────────────────────────┐ │ │ │   │
 data/images_meta.json ──► src/data_reel.js         │ │ │ │   │        src/page.html
        (/*__IMGMETA__*/{}  → JSON, compact)      │ │ │ │ │   │        ─────────────
 src/data_under.js ──────────────────────────────┐ │ │ │ │ │   │   <style>/*__CSS__*/</style>  ◄──── css
 src/data_pulse.js ────────────────────────────┐ │ │ │ │ │ │   │   …shell markup, footer with
 src/data_atlas.js ──────────────────────────┐ │ │ │ │ │ │ │   │   ${ALLCOUNT} ${PEOPLECOUNT} ${LOTCOUNT} ${NGACOUNT}
 src/data_world.js ────────────────────────┐ │ │ │ │ │ │ │ │   │   ${UNDERCOUNT} ${HUBCOUNT} ${SEGCOUNT} ${INSTCOUNT}
   │ the nine files, evaluated in a Node   │ │ │ │ │ │ │ │ │   │   <script>
   └─► vm sandbox (node -e) ─► counts      │ │ │ │ │ │ │ │ │   │   /*__DATA_HOUSES__*/   ◄── data_houses.js
 src/under.js  ──► /*__UNDER__*/  ─┐       │ │ │ │ │ │ │ │ │   │   /*__DATA_MARKET__*/   ◄── data_market.js
 src/pulse.js  ──► /*__PULSE__*/  ─┤       │ │ │ │ │ │ │ │ │   │   /*__DATA_MORE__*/     ◄── data_more.js
 src/atlas.js  ──► /*__ATLAS__*/  ─┼─► src/app.js (assembled)  │   /*__DATA_PEOPLE__*/   ◄── data_people.js
 src/clinic.js ──► /*__CLINIC__*/ ─┘                 │         │   /*__DATA_REEL__*/     ◄── data_reel.js (+IMG JSON)
                                                     │         │   /*__DATA_UNDER__*/    ◄── data_under.js
 data/nga_subset.json ──► JSON, compact, '</' → '<\/' ┼──────┐  │   /*__DATA_PULSE__*/    ◄── data_pulse.js
 src/reel.js ────────────────────────────────────────┼────┐ │  │   /*__DATA_ATLAS__*/    ◄── data_atlas.js
                                                     │    │ │  │   /*__DATA_WORLD__*/    ◄── data_world.js
                                                     │    │ └──┼─► const NGA=/*__NGA__*/[];
                                                     └────┼────┼─► /*__APP__*/
                                                          └────┼─► /*__REEL__*/
                                                               │   </script>
                                                               ▼
                       build/rostrum.html  (the artifact page: <title>, <link>, <style>, markup, one <script>)
                       build/preview.html  (= '<!doctype html><html lang="en"><head>…viewport…reset…</head><body>' + the same + '</body></html>')
```

Facts worth knowing about the build:

- **Order of evaluation in the page** is the order of the `<script>` body: the thirteen data files (houses → market → more → people → reel → under → pulse → atlas → world → flows → globe → circle → bench), then `const NGA`, then the app IIFE, then the Reel IIFE. A data file may reference a constant from an earlier data file at top level; anything later is a forward reference that only works inside a function body. `data_pulse.js` does this legitimately (`PS` closes over `PULSE_SRC` in the same file); no data file references another at top level today. The order is stated in a comment at the top of the `<script>` in `page.html` and, for the engines, in the comment block above the four placeholders in `app.js` (what an engine may use at load, and why `RENDER` and `window.__S` must stay below them).
- **Placeholders** are exact strings: `/*__CSS__*/`, `/*__DATA_HOUSES__*/` … `/*__DATA_WORLD__*/`, `/*__NGA__*/[]` (the `[]` is part of the placeholder, so the unbuilt template is itself valid JavaScript), `/*__APP__*/`, `/*__REEL__*/` in `page.html`; `/*__UNDER__*/`, `/*__PULSE__*/`, `/*__ATLAS__*/`, `/*__CLINIC__*/` in `app.js` (lines 449–452, after the Lexicon and before the palette); `/*__IMGMETA__*/{}` in `data_reel.js` line 2. The build asserts that each occurs exactly once in its file (a missing or doubled placeholder stops it) and, after assembling, that no `/*__X__*/` or `${…COUNT}` token is left in the output. The replacement itself is global, so a placeholder string occurring inside a data string would still be replaced.
- **Counts.** `${ALLCOUNT}` (HOUSES + PLAYERS), `${PEOPLECOUNT}`, `${LOTCOUNT}` (RESULTS + RESULTS_MORE), `${UNDERCOUNT}` (ATLAS), `${HUBCOUNT}`, `${SEGCOUNT}`, `${INSTCOUNT}` (INSTITUTIONS) come from evaluating the nine data files in a Node `vm` sandbox exactly as the lint does (`const` → `var`, the IMG JSON injected) and reading `.length`; `${NGACOUNT}` is `len(nga)`. The tokens appear in the colophon (`page.html`) and in the Reel's closing card (`data_reel.js`, kind `cta`) and are substituted over the whole assembled output last. If Node is missing or the evaluation throws, the build prints `warning: counting with regexes (…)` on stderr and falls back to the old regexes over the source text (`\n\{id:'`, `\n\{artist:'`, `\n\{n:'`, and `split()` anchors such as `const HUBS=` … `const COUNTRY_SHARE`); a count of zero in either mode stops the build. The summary line says which mode was used (`counted by node` / `regex`). Note that a data file that fails to evaluate is therefore not a build error by itself: the page is still written and `test.js` or the lint reports the breakage.
- **Escaping.** The NGA JSON and the IMG JSON have `</` escaped to `<\/`. Everything else is pasted verbatim, so the build scans every piece (stylesheet, each data file, the assembled app, the Reel, both JSONs) for `</script` case-insensitively and refuses if it finds one.
- `build/preview.html` wraps the same bytes in a document skeleton (doctype, `<html lang="en">`, viewport, a tiny reset); the artifact host supplies its own skeleton for `rostrum.html`. The preview is what `test.js`, `tools/audit_runtime.js` and `tools/shots.js` load over `file://`.
- Output size: 1.6 MB; roughly 116 KB is `data_world.js` path strings and about 728 KB the NGA JSON. There is no minification.

---

## 3. Runtime

### 3.1 Boot sequence (`start()`, app.js 496–498)

`start` runs at the end of the app IIFE (immediately if the document has parsed, else on `DOMContentLoaded`; the `<script>` sits after the markup, so in practice immediately). Before `start`, the IIFE body has already run its top-level statements: helpers (`esc`, `slug`, `norm`, `words`, `fdate`, `fspan`, `mm`, `bn`, `store`…), the capture-phase `error` listener for broken images (line 27), the data assembly at lines 34–52 (`RESULTS.push(...RESULTS_MORE)`, `PRIVATE_TREATY.push(...PRIVATE_MORE)`, `STORIES.unshift(...STORIES_MORE)`; `PEOPLE[i].id = 'p'+i+'-'+slug(name)`; `RESULTS[].id = slug(surname-title)` and `.chain` from `CHAINS[title]` or a matching `PROV_CASES` entry; `BYPRICE` ranks; `ALL` = HOUSES tagged `kind:'house'` + PLAYERS tagged `kind:'player'`; `NGA_ARTISTS`, `ARTISTS`), the engines' own top-level constants (`FLOW`, `PRESETS`, `LENS` read from storage, `REGION_BOX`, `LABEL_OFF`, `CLINIC_FLAGS`, `STRICT_EXPORT`/`NO_AML` derived from `REGIMES`…), `const RENDER` and `window.__S`.

Then, in order:

1. `fixShell()` — sets `lang="en"` on `<html>` if the host's skeleton did not. That is all it does now: `page.html` itself carries the `<div id="drawer" role="dialog" inert>`, the `title`d masthead chips and the menu button's `aria-controls`/`aria-expanded`.
2. `initTheme()` — applies `store.get('theme')` as `data-theme` on `<html>`; wires `#themeBtn` (toggles between the current or system scheme and its opposite, persists).
3. `initPalette()` — `buildIndex()` builds the palette index once (sections, organisations, lots, artists, people, upcoming, collectors, stories, terms, dealers, signals, dates, undercurrents, stations, symptoms, vitals, hubs, segments, fairs, institutions, reports) and precomputes each entry's normalised search text; binds the input, arrow keys, Enter.
4. `initNav()` — nav buttons (`data-v="reel"` opens the Reel over the page on screen through `openReelHere`, the Floor only when nothing is shown yet; every other value calls `go()`), home button, menu button (`aria-expanded`), lightbox click-to-close, Tab traps on drawer/palette/lightbox, the global `keydown` (Ctrl/⌘-K opens the palette at any time; Escape closes the lightbox, else defers to the Reel if it is open, else closes the palette, else the drawer; with the Reel closed and no input focused, digits 1–9 switch to `VIEWS[n-1]` (Floor to Salon) unless a modifier is held, and `/` opens the palette), and `hashchange → route`.
5. Drawer close and scrim click → `closeDrawer`.
6. `renderView('desk')` and `renderView('salon')` are forced before routing, because `initCaps()` will draw the pipeline, the board and the members into their DOM.
7. `route()` — renders and shows whatever the hash asks for (§3.2).
8. `booted = true` — from here `show()`/`detail()` move focus to the view heading when nothing sensible has focus.
9. `initCaps()` — asynchronous; requests the four host capabilities in parallel and subscribes to the database (§3.12).
10. A debounced `resize` listener redraws the treemap (Floor only) and re-measures scrollable regions.

### 3.2 Routing (`route()`, `onAddress()`, `setHash()` in app.js)

The hash is the only URL state, and since v21 it keeps a history. `route()` runs at boot and through `onAddress()` on every `hashchange` and `popstate`, once per change (`lastHash` is the address last handled, so a browser that reports both events routes once). Internal navigation writes the hash with `setHash(h, push)`: a view (`go`) and a dossier (`detail`) push an entry once the app has booted and while no address is being routed (`booted`, `routing`), so Back and Forward walk the reader's path; drawers, the station ring and an address that is already current replace the entry. Neither fires `hashchange`, so the router never re-enters itself. `setHash` returns whether it pushed: only then does `detail()` relabel the dossier's back button with the place it came from (`placeName`: a view's nav name, Signals capitalised, a drawer's view, a dossier's kind) and send it through `history.back()`, so the button and the browser agree; otherwise the button keeps its `data-go`. `restoreAddress(h)` puts an earlier address back without a new entry (with no address to restore, the Floor replaces the Reel's). `pageHash` is the address whose page is on screen, set by `setHash` and by the Reel branch when it shows the Floor; when the Reel closes back through history it names its destination first (`__S.returning`), and `onAddress` skips routing when that page is still on screen, so a dossier keeps its back button and the Lab its scroll. Grammar, in the order `route()` tests it:

| Hash | Handled by | Result |
|---|---|---|
| *(empty)*, `#reel`, `#reel-N` | `window.__REEL.open(i)`; the Floor is rendered and shown underneath only when no view is on | the Reel open on card N (1-based) over the page on screen. An entry the browser made for a link or a typed address (no state) is marked `{reel:1, from:<the address before>}` first, so Close returns there (§3.7). N is clamped to 1…`REEL.length` before the call, so `#reel-0` opens the first card and `#reel-999` the last; the Reel then rewrites the hash to the card it shows |
| `#floor` `#pulse` `#atlas` `#houses` `#people` `#hammer` `#signals` `#ledger` `#salon` `#undertow` `#desk` `#lab` `#lexicon` `#circle` | `go(v)` | the view (lazy render, §3.3) |
| `#lab-<instrument>`, `#lab-limits-<area>` | `go('lab')`, `setHash` (kept), scroll and focus | the Lab at that instrument (`LAB_INSTR` ids) or at that area of the limits register (`LIMIT_AREAS` keys) |
| `#inst-<id>` | `go('atlas')`, `openInstitution(id)` | Atlas with the institution drawer |
| `#symptom-<id>` | `go('pulse')`, `openSymptom(id)` | Pulse with the diagnosis drawer |
| `#hub-<id>` | `go('atlas')`, `openHub(id)` | Atlas with the hub drawer |
| `#segment-<id>` | `go('atlas')`, `openSegment(id)` | Atlas with the segment drawer |
| `#under-<id>` | `go('undertow')`, `openAtlas(id)` | Undertow with the undercurrent drawer |
| `#station-<id>` | `go('undertow')`, `selectStation(id,true)`, `setHash` | Undertow with the ring turned to the station |
| `#person-p<i>-<slug>` | `openPerson(id)` | dossier page |
| `#house-<id>` | `openOrg(id)` → `openHouse` or `openPlayer` (`byId` searches HOUSES ∪ PLAYERS) | dossier page |
| `#lot-<slug>` | `openLot(lotById(slug))`, slug = `slug(surname + '-' + title)` | dossier page |
| `#artist-<slug>` | `openArtist(artistBySlug(slug))`, from `ARTISTS` = NGA artists ∪ RESULTS artists | dossier page |
| `#collector-<id>` | `openCollector(id)` | dossier page |
| `#story-<id>` | `openStory(id)` | dossier page |
| anything else, or an id that does not resolve | `go('floor')` | Floor, hash rewritten to `#floor` |

`slug()` (app.js 11) lowercases, strips `’'".,:()`, turns every other non-alphanumeric run into `-` and trims; `LINKS(artist, slug)` in `data_more.js` receives it so the Artnet URL and the deep link agree. The dossier routes do not call `go()`, so `current` keeps its previous value and the masthead shows no active section while a dossier is open; the dossier's back button (`back(v,label)`) calls `go(v)`.

Hash writers: `go` (view, pushed), `detail(html, hash)` (dossiers, pushed; it also keeps the hash in `detailHash`), `openAtlas`/`openSymptom`/`openHub`/`openSegment`/`openInstitution` (drawers that are deep-linkable, replaced), the station and Lab branches of `route` (replaced), and the Reel's `setAddr()` (`#reel-N`, §3.7), which reports each address to the app through `__S.noteHash` so `lastHash` stays true. Drawers for upcoming lots, evidence, provenance records, vital signs and the lens set no hash and have no deep link. `closeDrawer` gives the address back: if the hash is one of the five drawer kinds it writes `detailHash` when a dossier is open underneath, else `current` (`test.js` asserts both cases).

### 3.3 Views: registry and lazy rendering

- `VIEWS` (app.js 85) is the ordered list of twelve view ids; the order is also the 1–9 hotkey order and the order of the palette's "Section" entries, whose display names live in a parallel array in `buildIndex()` (line 456) that must be kept aligned by hand (the palette shows a hotkey only for the first nine).
- `RENDER` (line 490) maps each id to its renderer: `renderFloor`, `renderPulse` (pulse.js), `renderAtlas` (atlas.js), `renderHouses`, `renderPeople`, `renderHammer`, `renderSignals`, `renderLedger`, `renderSalon`, `renderUndertow` (under.js), `renderDesk`, `renderLexicon`.
- Each view owns a `<section class="view" id="v-<id>">` in `page.html`, plus `#v-detail` for dossiers. `show(v)` toggles `.on`, closes the drawer, runs `firstVisit()`, syncs the nav, scrolls to top, marks scrollable regions, settles focus.
- `rendered[v]` (line 86) makes rendering lazy and one-shot: `go()` calls `renderView(v)` only the first time. `renderView` isolates each renderer in try/catch (a failing view shows a one-paragraph notice and logs; other views are unaffected), then runs the three cross-cutting binders (`bindAtlasLinks`, `bindUnderLinks`, `bindLensButtons`) on the section, and records the first render time in `perf[v]` (exposed as `window.__S.perf`).
- After the first render a view is never re-rendered. Interactive parts redraw themselves with module-level state objects and draw functions: Houses `hstate`/`drawDir`; People `pstate`/`drawPeople`; Hammer `rstate`/`drawHammer`; Ledger `lstate`/`drawLedger`; Undertow `FLOW`/`drawFlow`, `stationSel`/`selectStation`, `atlasFilter`+`atlasQ`/`drawAtlas`, `drawChecks`; Pulse `eraSel`/`drawLongview`; Atlas `atlasRegion`/`drawHubs`, `segGroup`/`drawSegments`; Desk `pipeline`/`drawPipeline`, `watchlist`/`drawWatching`; Salon `posts`/`drawPosts`, `members`/`drawMembers`. The lens apply (`openLens`) re-renders every `.lens` bar and `.foryou` block in place, in whichever views exist.
- **Free-text search** (directory, people, hammer, ledger, palette) normalises both sides with `norm()` (app.js 13: lower case, `’` → `'`, diacritics stripped), so `sotheby's` finds Sotheby’s and `cezanne` finds Cézanne. The Undertow atlas filter and the glossary filter still compare plain `toLowerCase()`.
- **Editorial copy that moved into the data**: the Floor hero (`HERO`), the "Figures verified …" chip (`MARKET.verified`), the third and fourth KPI tiles (`evTile()` over `EVIDENCE.bigthree`/`.private`), the Floor teaser strips (`FLOOR.vitals`, `FLOOR.under`), the wire's and the dispatches' date ranges (from `NEWS[].dt`, `DISPATCHES[].d`), the ECG label (`SERIES.global`), the fairs range (`FAIRS`), and the counts "all eleven" signals, "thirty-six artists", "thirty-one hubs / twenty-four segments / twenty-nine institutions" (`words(X.length)`). **What is still literal in the engines**: the KPI labels and chart subtitles ("Global art market, 2025", "2019–2025", "2025 sales by country"), the Hammer period filter, "2026 schedule" (lot page, Lexicon), "all four major houses raised it in 2026", "Leadership, 2026", the Signals framing ("in 2026", "to June 2027", "tested 1 October 2026"), the Pulse chart notes and "sixteen readings, 2025 to October 2026", "sixteen diagnoses", "The long view, 1744–2026" and its era chips, "Verified against the 2026 reports", "Museums, 2025", the Atlas "2025 share" and its year-ahead line on 2027 dates, "twenty-four corners", the Undertow "sixteen stations", "Ten checks", the Ledger's "81,540 objects" (twice), the Clinic year input `max="2026"`, the Reel's "Art Basel & UBS Global Art Market Report 2026" and its "2025" watermark, and the spelled-out "sixteen vital signs" on the Floor. REFRESH.md §3 step 1b is the list to re-read at every refresh.

### 3.4 Dossier pages and drawers

Two presentation modes share one convention: a **dossier** replaces the main area; a **drawer** slides over the current view.

- `detail(html, hash)` (line 108): closes the drawer, writes `#v-detail`, shows it, clears the nav highlight, scrolls to top, records `detailHash` and sets the hash, binds copies/tips/links/lightbox, marks scrollables, settles focus. Used by `openHouse`, `openPlayer`, `openPerson`, `openLot`, `openArtist`, `openStory`, `openCollector`. Dossiers carry `back(view,label)` and, where it makes sense, `watchBtn('kind:id')` (★ Watch) and an "Add to Desk" button that calls `addToPipeline`.
- `openDrawer(title, sub, bodyHtml)` (line 116): remembers the opener for focus return, fills `#dTitle`/`#dSub`/`#dBody`, clears the drawer's `inert`, makes the page behind `inert`, binds copies/links/lightbox, focuses the close button. `closeDrawer` (line 117) reverses it, restores the hash (§3.2) and returns focus. Used by `openUpcoming`, `openEvidence`, `openProv`, `openAtlas`, `openVital`, `openSymptom`, `openLens`, `openHub`, `openSegment`, `openInstitution`. Links inside a drawer that open a dossier or another view close the drawer first (`detail()` and `show()` both call `closeDrawer`).
- Drawer bodies that are deep-linkable include a "Copy link" button whose value is `location.href.split('#')[0] + '#<kind>-<id>'`.

### 3.5 Binding convention (`data-*` → handler)

| Attribute | Binder | Handler |
|---|---|---|
| `data-org` `data-lot` `data-artist` `data-collector` `data-story` `data-go` `data-ev` `data-person` `data-up` `data-flowlot` | `bindLinks` (app.js 109) | `openOrg`, `openLot(lotById)`, `openArtist`, `openCollector`, `openStory`, `go`, `openEvidence`, `openPerson`, `openUpcoming(+i)`, `flowForLot(lotById)`; each element is made keyboard-operable by `keyable()` and gets one handler per selector (`el.__b[sel]` guard) |
| `data-under` `data-filter` | `bindLinks` (under only) and `bindUnderLinks` (under.js 94) | `openAtlas`, Atlas-of-undercurrents filter (`atlasFilter`, `drawAtlas`) |
| `data-symptom` `data-hub` `data-segment` `data-vital` `data-flowhub` `data-era` `data-lens-open` | `bindAtlasLinks` (pulse.js 34; calls `bindLensButtons`) | `openSymptom`, `openHub`, `openSegment`, `openVital`, `flowForHub`, `drawLongview`, `openLens` |
| `data-lb` | `bindLightbox` (app.js 55) | `openLightbox(IMG id)` |
| `data-tip` | `bindTips` (app.js 129) | tooltip `#tip` on hover and focus |
| `.copy[data-v]` | `bindCopies` | `copyText` (clipboard API, textarea fallback, toast) |
| `[data-watch]` | `bindWatch` | `toggleWatch` |
| `data-reel` | bound locally in `renderFloor`/`renderSalon` | `window.__REEL.open(i)` |
| `data-inst`, `data-region`, `data-group`, `data-station`, `data-station-go`, `data-preset`, `data-prov`, `data-delpost`, `data-del`, `data-f`, `data-w`, `data-flag`, `data-g` | bound locally by their renderer | institution drawer, Atlas region/segment chips, ring stations and strip, station chips in an undercurrent drawer, flow presets, provenance rows, board post removal, pipeline row removal/fields, watch rows, clinic flags, first-visit guide buttons |

Every binder has a per-element guard (`__b`, `__u`, `__f`, `__a`, `__l`, `__lb`, `__k`, `__t`) so calling binders repeatedly on overlapping roots is safe; `bindCopies` has no guard and relies on being called once per freshly rendered fragment.

### 3.6 The palette

`buildIndex()` runs once at boot and produces `palIdx`: `{k (kind label), n (name), sub, v (right-hand value), f (action), s (normalised `n + sub + k`)}` for about 820 entries spanning every collection. `palSearch(q)` is a substring match of `norm(q)` over `s`, first 14 hits (or the first 8 entries when empty); `palPick` closes the palette and runs `f`. `#palres` is a `role="listbox"` of `role="option"` rows and the input's `aria-activedescendant` follows the highlighted row (`palMark`). Actions compose the public openers (`go`, `openOrg`, `openLot`, …) and, for Ledger dealers, click the dealer row after `go('ledger')`. Because the index is static, data added at runtime (board posts, pipeline rows) is not searchable, by design.

### 3.7 The Reel (`src/reel.js`)

A separate IIFE so that its helpers and timers cannot collide with the app's, pasted after the app so `window.__S` exists when it evaluates (`const R = window.__S` at line 13).

- **Bridge, app → Reel** (`window.__S`, at the end of app.js), 48 members. The Reel reads the openers `go, openLot, openAtlas, openSymptom, openHub, openSegment, openStory, openUpcoming, openEvidence`; the lookups `lotById, lotByTitle, houseName, flowModel, FLOW, premium, SCHED, pricePathSVG(r,tall), miniWorld(hubId), copy(text)`; the formats `mm, fdate, fspan, fmtUSD`; the data `ATLAS, SYMPTOMS, HUBS, SEGMENTS, SEGGROUPS, CALENDAR, SIGNALS, EVIDENCE, UPCOMING, STORIES, PRIVATE_TREATY, TODAY, NOW`; and the address hooks `restore(h)` (`restoreAddress`), `noteHash(h)` and `isBooted()`. The rest are hooks for `test.js` and the audit: `perf`, `labpRead`, `labhRead`, `labhHolder`, `dealerMatch`, `arrApplies`, `initFlow`, `dispName`, `impliedHammer`. The header comment of reel.js (lines 6–12) lists exactly this set and must be kept in step with app.js by hand. The Reel also reads six page globals directly: `IMG`, `LOTIMG`, `UPIMG`, `REEL`, `CREDIT`, `JOURNEYS`.
- **Bridge, Reel → app** (`window.__REEL`): `open(at)`, `close()`, `isOpen()`, `perf` (`build`, `firstCard` ms). The app calls `open` from the nav, the Floor and Salon buttons, the first-visit guide and `route()`; `go()` and `route()` call `close()` when navigating away; `initNav` consults `isOpen()` to suppress hotkeys and Escape while the Reel is up.
- **Cards**: `REEL` (data_reel.js) is an ordered list of 40 `{k, ref, i?, kick, big?, sub?}`. `card(c,i)` renders by kind, resolving `ref` through the bridge (lot/path → title; up → UPCOMING title; story → id; signal → SIGNALS title; treaty → work; kpi → EVIDENCE key; under → ATLAS id; journey → JOURNEYS id; symptom → SYMPTOMS id; hub → HUBS id; segment → SEGMENTS id; fees/cal/money/cta need no ref) and falls back to the item's own image when `i` is absent (it writes `c.i` and `c.pre` back onto the REEL entry). The `signal` card's button reads `All ${R.SIGNALS.length} signals`; the `cta` card's nav list is a literal of ten views (no Signals, no Lexicon). `safeCard` wraps each card so a broken reference becomes a placeholder card and later `#reel-N` links keep their positions. `build()` runs once, on first open.
- **Timing and input**: `DUR` per kind (16 kinds, 8–12 s); `tick()` drives the progress bar with `requestAnimationFrame` and advances; `prefers-reduced-motion` disables auto-advance, count-ups and the price-path draw; hold to pause, click left/right third, wheel, vertical swipe, arrow keys, `p` to pause. Space advances, also on the Close button where focus lands when the Reel opens, and presses any other focused control. Every opening starts the Reel playing; a hidden tab pauses only an open Reel; a paused Reel stays paused from card to card. `show(i)` wraps modulo (so Previous on the first card goes to the last), writes `#reel-N` through `setAddr`, preloads the next two images and sets the blurred backdrop; the clamp for incoming links lives in `route()`, not here. An upcoming lot whose sale date is before `NOW` gets the kicker “Offered · house · date · the result comes with the refresh”.
- **History**: every Reel entry carries `history.state.reel`. Opened from a page of this session by a button (`openReelHere`: the nav, the Floor, the Salon, the guide, the palette), the Reel pushes one entry `#reel-N` with `{reel:1, from:<the page's hash>}`; opened by a link or a typed `#reel-N`, the browser's own entry is marked the same way by `route()`. Later cards replace the entry. Close and Escape go back through history (`goBack`), so the browser's Back closes the Reel too and both land on the page it covered, which stays shown behind it and is not routed again. Back onto a Reel entry later reopens it with the same way out. Landed on directly (`#reel-N`, or no hash), the entry is `{reel:1, from:null}`, and closing it replaces the address with `#floor`, so Back leaves the page rather than reopening the Reel. A card that opens a drawer (an upcoming lot, the evidence) goes back first and opens the drawer over the page; a dossier opened from a card pushes over the Reel's entry and keeps its default back button. Ctrl-K does nothing while the Reel is open; the palette lists the Reel as a section.
- **Focus**: `openReel` remembers the opener and makes `.mast,.shell` inert; `closeReel` restores (keeping inert if a drawer is open) and returns focus.

### 3.8 The lens (`src/pulse.js` 1–20)

`LENS = {role, region}` with defaults `collector`/`na`, merged with `store.get('lens')`. `LENS_ROLES` and `LENS_REGIONS` (data_atlas.js) supply the vocabulary; each region names its hubs, its regime (`REGIMES.j`), its segments and its cities. The lens changes two things, and its copy says so: (1) the "For your desk" block (`forYou()`), rendered on the Floor and the Pulse (the Atlas shows the lens bar only): *Your room* (the region's first three hubs), *Your rules* (the regime's import/resale/AML/export lines), *Your corners* (the region's segments), *Your dates* (the next four CALENDAR+FAIRS entries in the region's cities) and *Your angle* (a role-specific line and buttons; the collector's "Follow the money here" button calls `flowForHub` on the first hub); (2) the default sale room of Follow the money: `lensRoom()` maps the region's first hub to `HUBS[].room` and that venue's `homeDest`, and `presetFlowFromLens()` writes them into `FLOW` when `renderUndertow` first runs and again when the lens is applied — but only while `FLOW.touched` is false, i.e. until the reader moves a control, picks a preset, opens a lot's flow or a hub's room. `openLens` is a drawer; applying it stores the lens, re-renders every `.lens` and `.foryou` fragment in place, re-presets the flow if untouched, and toasts. Nothing else reads `LENS`: the Signals and Atlas calendars and the Desk drafts are lens-independent.

### 3.9 Follow the money (`flowModel`, under.js 20–32)

Input `p` is the mutable `FLOW` object: `hammer` (USD), `house` (SCHED key, else Sotheby's), `venue` (VENUES key: ny, london, paris, hk, geneva), `imported` († lot), `structure` (none | house | third), `guar` (guarantee as a fraction of hammer), `feeShare` (guarantor's share of the overage), `seller` ('5' | '10' | '0' | '105' | '109'), `dest` (DESTS key: nyc, londonhome, parishome, hkhome, genevahome, freeport, delaware, museum), `living` (the resale-right box), `artist` (the lot's artist when the flow came from a lot, else `null`), `ship`, `ins` (rate), `loan` (none | bank 3% | spec 9%), and `touched` (set by `readFlow`, the presets, `flowForLot` and `flowForHub`; read by the lens, §3.8).

Steps: premium from the house's marginal schedule (`premium`, app.js 304) → price = hammer + premium → `exported` when the destination is in another country than the room or is in bond (`DESTS.bonded`, the Geneva freeport): the room's VAT is then zero-rated or refunded against proof of export (ATLAS `exportvat`, from the houses' own guides) → VAT on the premium (`VENUES.vatPrem`) and import VAT on the hammer (`VENUES.impVat`, imported lots only), both nil when exported → New York sales tax (venue ny and dest nyc) or New York use tax (dest nyc, bought elsewhere) → the destination's import VAT on the price (`DESTS.impVat`, charged unless `VENUES.country === DESTS.country`: `londonhome` 5%, `parishome` 5.5%, `genevahome` 8.1%) → resale royalty: on when the room has the right and, for a lot's artist, `arrApplies(artist, year, venue)` holds (in term: living, or dead within 70 years by `ARTIST_DIED`; a qualifying nationality: `ARTIST_NATION[artist]` in `ARR_NATIONS`, the UK, the EEA, Australia and New Zealand, an artist missing from the map being assumed to qualify), else when the box is ticked; nothing below the room's threshold (`VENUES.arrMin`: £1,000, €750); `arrAmount()` on the hammer in local currency (FX map inside the function: gbp/eur/chf/hkd from `FX`), tiered 4%→0.25%, capped at `VENUES.arrCap`, and split by `VENUES.arrPayer` into `arrBuyer`/`arrSeller` (the buyer in London and in Paris at auction) → seller's commission or enhanced-hammer bonus → guarantee `G` and the guarantor's fee on the overage (third-party only) → shipping, insurance (`ins × price`; nil where `DESTS.insured`, the museum loan), storage (`DESTS.storage`), loan interest (50% of price at the chosen rate), US estate tax (40% of the whole price: the marginal rate on an estate already above the exemption) and the resale break-even (buyer's all-in ÷ 0.95). The Sankey's nodes are sums of its links, the premium allocated to the guarantor's bonus and fee before the house (`flowSubsidy(m)` is what the house pays from its own pocket when fee and bonus exceed premium and commission, and the note under the diagram says so).

Output: `{H, prem, price, vatPrem, impVat, salesTax, useTax, destVat, arr, arrOn, arrBuyer, arrSeller, commission, bonus, G, fee, ship, taxes, buyer, seller, house, ins, storage, loanP, loanR, interest, estate, breakEven, V, D, sched, exported, imported}`. Consumers: `drawFlow` (Sankey, four KPIs, the 16-line ledger with a `data-under` source button per line — a row's atlas id may be a ternary of literals, which the lint reads — and the destination's rate and name printed from `D`, the five-room comparison), `flowDestinations()` (the same purchase in every destination: VAT in the room, tax on arrival, storage, the first year in all; a destination marked `defer` is shown but never called the cheapest), `flowMatrix()` (every room against every destination, the first year in all against the cheapest: ties within a dollar outlined, the route on screen underlined, `defer` columns shown but kept out of the minimum, the shading and the ranking; the reading names the cheapest route with `DESTS[].act` and the columns use `DESTS[].s`), `flowForLot(r)` (presets from a lot: implied hammer by bisection of `premium`, venue from `venueForCity(r.city)` through `VENUES[].cities` with New York as the fallback, `dest` = that venue's `homeDest`, `living` from `arrApplies(artist, saleYear)` over `ARTIST_DIED`: `null` = living, a year = died then and the right runs 70 years, `false` = not an artist's work), `flowForHub(hubId)` (pulse.js 20: `HUBS[].room` → venue, that venue's `homeDest`, New York when the hub has no valid room), `presetFlowFromLens()` (§3.8) and the Reel's `money` card ($100m at Sotheby's New York, computed through `__S.flowModel`). `PRESETS` (under.js 13–18) are four worked examples, each in its room's money (the London Klimt is a £74m hammer converted at `FX.gbp`); `initFlow()` rebuilds the controls and redraws after a preset, a lot, a hub or the lens changes `FLOW`. The hammer slider is logarithmic from $100k to $2bn (`FLOW_SL`, `flowSlPos`/`flowSlHammer`, ticks at $100k, $1m, $10m, $100m and $1bn), and `readFlow(src)` reads the hammer only when the slider itself moved, so a preset's hammer or a Lab round trip's $50k survives any other control; the guarantee is clamped to 40–100% (default 85) and the guarantor's fee to 0–50% (default 20). `flowSensitivity()` holds a third-party guarantee fixed in dollars, so in the −20% and −10% columns the guarantor buys at the irrevocable bid, with its own fee row. The five-room comparison tags every room within a dollar of the cheapest, as “tied cheapest” when there are several.

### 3.10 The Clinic (`src/clinic.js`)

Rendered inside the Desk (`clinicHTML`, `initClinic`). `diagnose()` reads artist, year, asking price, channel (auction | private | primary | direct), seller of record (person | company | estate | institution | principal | unknown), sale and destination jurisdictions (every `REGIMES` row), and twelve checkbox flags (`CLINIC_FLAGS`, each tied to an ATLAS id). `STRICT_EXPORT` and `NO_AML` are built at load from the data: `REGIMES.filter(r => r.strictExport === true)` and `REGIMES.filter(r => r.dealerAml === false)` (today uk, fr, de, it, cn, in, br, mx, pe, au and us, hk, cn, jp, kr, sg, ae, sa). Six risks start at 10 and add fixed increments, capped at 100 (`cap`): *Title and provenance* (+45 1933–45 gap, +50 undocumented antiquity, +15 freeport, +15 company seller, +15 undisclosed seller, +15 resale restriction, +15 possible lien, +5 European 1500–1945 work), *Authenticity* (+30 no catalogue raisonné/board, +20 pre-1800, +10 outside the auction room, +15 Chinese 20th-century segment), *Price and liquidity* (+25 price doubled, comparables in RESULTS: 0 / +10 / +20 by count, +15 ultra-contemporary, +10 private channel, +10 urgency, +5 guarantee), *Tax and border* (+15 destination import VAT, +20 strict-export jurisdiction and pre-1976 work, +25 CITES, +10 no dealer AML in the sale jurisdiction, +5 resale right at destination), *Counterparty and payment* (+60 payment to an intermediary's account, +20 dealer as principal, +10 agent-or-principal unknown, +15 deadline in hours, +10 undisclosed seller, +5 lien), *Condition* (+30 no condition report, +15 CITES, +10 pre-1900, +15 photographs/prints). Each increment pushes a note with an optional ATLAS id ("why"). Verdict: **Stop** if the worst risk ≥ 70; **Pause** if the mean ≥ 35 or the worst ≥ 50; otherwise **Proceed with the standard checks**. `segmentGuess(year, artist)` picks a SEGMENTS id from whole-name lists (`CL_SEGNAMES`) and year bands, and only when the year allows it (Simone Martini is not post-war, Zhang Daqian is Chinese 20th century); a Segment select (`#clSeg`) overrides the guess. `clinicArtist()` resolves a surname to the artist the data knows ("Bacon" → Francis Bacon) and the meta line says so; a blank year is read as undated, never as 0. Export is tested only when the work leaves the sale jurisdiction (destination ≠ sale), against that regime's own age threshold, with a note that value thresholds also apply; the resale right follows the sale jurisdiction through `arrInTerm`/`arrQualifies` (Bacon sold in London pays, Warhol nowhere). The notes end with a link to the limits register's Clinic area: the scores are increments chosen by the editor, not probabilities. Comparables are the artist's lots in RESULTS; the text version is copyable (the one `onclick` property in the code base).

### 3.11 Fee schedules

`SCHED` (app.js 303) holds marginal tiers for `sothebys`, `christies`, `phillips`, `bonhams`, `heritage`; `premium(house, amount)` applies them; `impliedHammer(house, total)` inverts by bisection. Used by the lot page (implied hammer, fee check), the Lexicon calculator, `flowModel`, `flowForLot` and the Reel `fees` card. The Lexicon's descriptive `FEES` table (data_market.js) is separate prose and must be kept in step by hand.

### 3.12 Storage and capabilities

**Browser storage** goes through `store` (app.js 19): keys are prefixed `subhasta.` and JSON-encoded; every read and write is try/catch-guarded and mirrored in `memStore`, so a throwing or absent `localStorage` keeps the session's own choices alive. Keys in use: `theme`, `seen` (first-visit guide), `bio` (Desk), `lens`, `pipeline` and `watch` (only when the database is unavailable), `under.checks`.

**Host capabilities** are requested in `initCaps()` (app.js 416–426) through `window.claude.use(name)`; without `window.claude` (file://) `finishCaps()` runs at once. The four (`sample`, `downloads`, `db`, `user`) are requested together with `Promise.all`, each wrapped so a rejection or a throw becomes `null`; a host that answers none settles in one timeout (about 10 s), not four, and one refusal does not block the others. `myId` is then read from `user`, the three `onSnapshot` subscriptions are opened, the watch list is fetched, and `finishCaps()` writes the status lines.

| Capability | Used for | Fallback without it |
|---|---|---|
| `db` | `board` collection (Salon posts, newest 60), `members` collection (one card per user, doc id = user id), `data/users/<uid>/desk/pipeline` (the pipeline, one doc per row), `data/users/<uid>/watch` (the star list); all live through `onSnapshot` | board and roster show a calm message; pipeline and watch list live in `store` ("Saved in this browser only") |
| `user` | `id()` for ownership and private paths; `profiles(ids)` for display names (profile scope) | posts show "Member"; no cards can be saved |
| `sample` | "Refine with Claude" on the Desk draft (`sampleRef.json(prompt, {modelTier:'default'})`) | the button stays hidden |
| `downloads` | CSV save for the pipeline and the Pulse data | the CSV is copied to the clipboard |

The declaration stored on the artifact (read from its file listing on 10 October 2026) is `{"comments":{"composer_only":true},"db":{"rules":[{"path":"members","read":"view","write":"owner"},{"path":"members/{self}","write":"interact"},{"path":"board","read":"view","write":"owner"},{"path":"board/{self}","write":"interact"}]},"downloads":{},"sample":{},"user":{"scopes":["profile"]}}`: every signed-in viewer can read the roster and the board; a contributor can write only their own card (`members/<id>`) and their own board document (`board/<id>`, which holds that member's posts); the owner can write all. The app takes a post's author from its document id and spreads the id after the body (v21), so a body that names another author or id is ignored. `data/users/<id>/…` is private to that user by platform rule. Status is shown on the Desk ("Store: connected" / "this browser only"; "Claude: available") and the Salon.

### 3.13 Theme and design tokens

`src/style.css` defines the "Subhasta" system as custom properties on `:root`, dark first: surfaces `--ground --ground2 --paper --paper2`, rules `--rule --rule2`, inks `--ink --ink2 --ink3`, accents `--gilt --gilt2 --ongilt --claret --lapis --verd`, chart series `--c1 --c2 --c3 --cx` (gilt, claret, lapis, neutral), `--grid --shade --flap`, type stacks `--display` (Libre Caslon Display), `--read` (Libre Caslon Text), `--ui` (Instrument Sans), `--mono` (IBM Plex Mono), layout `--top --max`. The light values are declared twice: under `@media (prefers-color-scheme: light)` for `:root:not([data-theme="dark"])` and under `:root[data-theme="light"]`; `initTheme` writes `data-theme` on `<html>`. `@media print` overrides the palette for the Pulse briefing (`printPulse` calls `window.print()` and nothing else); `@media (prefers-reduced-motion: reduce)` collapses every animation and transition. Sections of the stylesheet follow the views (masthead, shell, hammer board, KPI row, treemap, charts, lot rows, tables, toolbar, directory, dossier, signals, ledger, salon, desk, lexicon, drawer/palette/toast, responsive, people, the Reel, images, undertow, lens, pulse, atlas, clinic, institutions, guide, reduced motion, broken images). Breakpoints in use: 1320, 1180, 900, 600, 480 px and two height queries for the Reel.

### 3.14 Focus, accessibility and error handling

Helpers: `isVisible`, `focusEl`, `rememberOpener`, `returnFocus`, `settleFocus` (falls back to the view's `h1`), `trapTab`, `setInert` (`.mast,.shell`), `markScrollables` (adds `tabindex`/`role=region` to overflowing `.tblwrap,.sankwrap,.sstrip,.longview,.strip-imgs,.pal .res,.gallery`, and removes only what it added), `keyable` (Enter/Space on non-button clickables). Overlays (drawer, palette, lightbox, Reel, first-visit guide) remember their opener, make the page behind inert and return focus; the guide's `done()` leaves the page inert if a drawer or the Reel is still open over it. `renderView` isolates renderer failures; `window.error` and `unhandledrejection` log and show one toast per page load (`reportError`). A capture-phase image `error` listener turns broken thumbnails into the "§" placeholder and removes broken hero/figure pictures. Verified state: `audit/runtime_audit.md` and the `all checks passed` line of `npm run audit`.

---

## 4. Data model

One table per file. "Readers" are the engine files that reference the constant (from `tools/globals.py`); "keys referenced elsewhere" are the fields other collections or the engines point at (the cross-reference rules are in `tools/lint_data.js` `REFS`). Field lists come from the data as it stands; the lint's `SCHEMA` table names the subset the engines dereference without a guard.

### `src/data_houses.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `HOUSES` (16) | `{id, name, type (TYPES key), tier 1–3, founded, founder, hq, hqAddress, rooms, ownership, leadership:[[name,title]], employees, sales:{label, y25?, y24?, yoy, detail, cur?}, series:[[year,value]], spec, web, contacts:[[label,value]], links:[[label,url]], fees, facts:[], approach, wiki, sources:[url]}` | app | `id` ← RESULTS/RESULTS_MORE/UPCOMING `.house`, ROUTES `.org`, PEOPLE `.org`, TIMELINES keys, HOUSEIMG keys, STORIES `.players`, `SCHED` keys (app.js); `name` ← `houseName()`; leadership names ↔ PEOPLE `.n` (soft match for person buttons) |
| `PLAYERS` (51) | `{id, name, type, founded, founder, hq, rooms?, lead, scale?, known, web, contact?, facts:[], src:[url]}` | app | `id` ← PEOPLE `.org`, STORIES `.players`; merged with HOUSES into `ALL` (ids must not collide) |
| `TYPES` | `{auction, gallery, advisory, finance, insurance, fair, data, logistics, freeport}` → label | app | keys ← HOUSES/PLAYERS `.type`; `TYPE_ORDER` (app.js) must list every key to get a filter chip |

### `src/data_market.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `RESULTS` (75) | `{artist, title, year?, price (USD m incl. premium), house, city, date (ISO), cat (CATS), rec:[], note}`; `id`, `chain`, `rank` are added at boot | app, under, clinic | `title` ← LOTIMG keys, CHAINS keys, JOURNEYS `.lot`, REEL `lot`/`path` refs, PROV_CASES `.t` (chain fallback); `artist` feeds `ARTISTS` and must be an `ARTIST_DIED` key; `city` → `VENUES[].cities` (else Follow the money assumes New York; lint INFO); generated `id` ← `#lot-…`, watch keys |
| `CATS` (8) | `[string]` | app | ← RESULTS `.cat` |
| `PRIVATE_TREATY` (10, +6 from `PRIVATE_MORE` at boot) | `{work, price (string), year, who, note}` | app (via `__S`: reel) | `work` ← REEL `treaty` refs |
| `RECORDS` (23) | `[category, work, price, where-when]` | app | — |
| `MARKET` | `{verified ('D Mon YYYY'), global:{y25,y24,growth,peak,dealers,dealersGrowth,auction,auctionGrowth}, countries:[[name,bn,pct]], segments:[[label,text]], h1_2026:[[measure,value,source]], bigThreeYears:[year], bigThree:[[house,[values]]], christiesRegions:[[region,m]], christiesCats:[[cat,m]], sources:[[label,url]]}` | app (Floor), under (`vflag`) | `verified` is the one verification date: the Floor chip and every V-flag tooltip read it; `segments`, `christiesCats`, `sources` are rendered nowhere |
| `HERO` | `{img (IMG id), alt, fp, cap, k (kicker), h (headline), p, acts:[{reel:i | up:i | story:id, t}]}` | app (`renderFloor`) | `img` → IMG; `acts[].story` → story ids; `reel`/`up` are indices into REEL/UPCOMING (lint checks the range) |
| `FLOOR` | `{vitals:[VITALS ids], under:[ATLAS ids]}` | app (`renderFloor`) | the two Floor teaser strips |
| `ARTIST_DIED` (60) | `{artistName: year | null (living) | false (not an artist's work)}` | under (`arrApplies`), clinic | keys ← every `.artist` in RESULTS, RESULTS_MORE and UPCOMING (lint ERROR when one is missing) |
| `ARTIST_NATION` (30) | `{artistName: two-letter code}`, nationality at death or today | under (`arrQualifies`), clinic | keys ← every lot artist whose right may still run (living, or dead within 70 years of `TODAY`'s year; lint ERROR when one is missing) |
| `ARR_NATIONS` (33) | `[two-letter code]`: the UK, the EEA, Australia and New Zealand | under | the nationalities the UK and French rights pay in the model; other reciprocal countries are not listed (a limit in `LIMITS`) |
| `SIGNALS` (11) | `{t, dir heat/cool/steady, p, s:[[label,url]]}` | app (via `__S`: reel) | `t` ← SIGIMG keys, REEL `signal` refs; `.length` drives "all eleven" and the Reel button |
| `NEWS` (21) | `{d (display, '2 Oct'), dt (ISO), o, h, s, u}` | app | `dt` gives the wire its date range (first/last) |
| `CALENDAR` (36) | `{d, e?, n, c, city, u?, sub?, exp?}` | app, pulse, circle (via `__S`: reel) | — (filtered by `NOW`, the later of `TODAY` and the reader's local date; `exp` marks an expected, unannounced date) |
| `FEEDS` (15) | `[name, url, status]` | app | — |
| `FEES` (4) | `{h, eff, t:[[tier,rate]]}` | app | prose twin of `SCHED` |
| `GLOSSARY` (36) | `[term, russian, definition]` | app | — |
| `ANATOMY` (9) | `[step, text]` | app | — |
| `CAREERS` (7) | `{r, w, p}` | app | — |
| `PROV_CASES` (6) | `{t, a, lesson, chain:[[when,who,price?]]}` | app | `t` matched against RESULTS titles at boot to supply a `chain` when CHAINS has none |
| `DEALERS` (33) | `[name, mentionCount, note, key, {alt?, not?}?]` | app, lab_prov, lab_hands | `dealerMatch(d)` (app.js) reads `key` and the `alt` spellings as whole words in any case, after the `not` names (a collector or another firm whose name contains the key) are struck out, in a history's main text; one matcher for the Ledger's dealer filter, the palette (`ledgerDealer`), "Dealers in these chains" on artist pages (each opens the Ledger on that dealer and artist), the Lab's dealers table and the hands instrument's dealer names, so their counts agree |
| `APIS` (25) | `[name, description, access (free/key/paid), url]` | app | — |

### `src/data_more.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `TIMELINES` | `{houseId: [[year, event]]}` | app | keys → HOUSES ids |
| `CHAINS` (22) | `{lotTitle: [[when, who, price?]]}` | app | keys → lot titles; drives `pricePath` through `parseUSD`/`parseYear` |
| `COLLECTORS` (24) | `{id, name, who, buys:[], note, src:[url]}` | app | `id` ← STORIES `.players`, `#collector-…`, watch keys |
| `STORIES` (15, +3 `STORIES_MORE` unshifted at boot) | `{id, t, dek, body:[paragraphs], players:[org or collector ids], src:[[label,url]]}` | app, under (via `__S`: reel) | `id` ← STORYIMG keys, ATLAS `.story`, SYMPTOMS `.link ['story',id]`, HERO `acts[].story`, REEL `story` refs |
| `RESULTS_MORE` (21) | as RESULTS | app | pushed into RESULTS at boot |
| `PRIVATE_MORE` (6) | as PRIVATE_TREATY | app | pushed at boot |
| `EVIDENCE` | `{key: {l, v, n, s:[[label,url]], d?, chg?, by?}}`; keys global, auction, bigthree, private, h1, us | app (via `__S`: reel) | keys ← `data-ev` literals, `hbars(…, ev)` calls, REEL `kpi` refs; the two keys passed to `evTile()` in `renderFloor` (bigthree, private) must carry `d`, `chg`, `by` and a `v` that starts with a figure (the tile splits it into number and unit) |
| `LINKS` | `(artist, slug) => [[label, url]]` (search links; uses the app's `slug`) | app | — |

### `src/data_people.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `ORG_ALIASES` | `{orgId: displayName}` for PEOPLE `.org` values that are not organisations (today `ppw`, `npap`) | app (`orgName`) | keys must not collide with HOUSES/PLAYERS ids (`byId` would win; lint ERROR) |
| `PEOPLE` (96) | `{n, org (HOUSES/PLAYERS id or ORG_ALIASES key), t, city, remit, url, note, g (PGROUPS key), since?, email?}`; `id = 'p<i>-<slug(n)>'` at boot | app, atlas | `n` ↔ HOUSES leadership names; `id` ← `#person-…` |
| `ROUTES` (4) | `{org, items:[[label, url-or-email]]}` | app | `org` → HOUSES ids |
| `UPCOMING` (8) | `{artist, title, year?, est, house, city, date, note, chain?:[[when,who,note?]], src (url)}` | app (via `__S`: reel) | `title` ← UPIMG keys, REEL `up` refs; index ← `data-up`, HERO `acts[].up`; `artist` → ARTIST_DIED |

### `src/data_reel.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `IMG` (117, injected from `data/images_meta.json`) | `{id: {a (artist), t, y, c (collection), w, h, fp ('x% y%' focal point), avg (hex), src ('owner/repo')}}` | app, under, pulse, atlas, reel | ids ← every image field below, `HERO.img` and every `img/<id>.jpg` literal in the engines; each id needs `build/img/<id>.jpg` and `build/img/t/<id>.jpg` |
| `LOTIMG` (33) | `{lotTitle: {i, x? (the lot itself), n (caption)}}` | app, reel | keys → lot titles |
| `UPIMG` (5) | `{upcomingTitle: {i, x?, n}}` | app, reel | keys → UPCOMING titles |
| `STORYIMG` (10) | `{storyId: imgId}` | app | keys → story ids |
| `HOUSEIMG` (9) | `{houseId: {i, n}}` | app | keys → HOUSES ids |
| `SIGIMG` (5) | `{signalTitle: imgId}` | app | keys → SIGNALS titles |
| `CREDIT` | `(imgId) => 'artist, title, year. collection. Public domain.'` | under, reel | — |
| `REEL` (40) | `{k, ref?, i?, kick, big?, sub?}`; the `cta` card's `sub` carries `${HUBCOUNT}`, `${SEGCOUNT}`, `${INSTCOUNT}` for the build | reel | `k` → `DUR` keys in reel.js; `ref` per kind (§3.7); index ← HERO `acts[].reel`, `data-reel` |

### `src/data_under.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `STATIONS` (16) | `{id, n, k, brief, money, check, img?, cap?, x?}` | app, under | `id` ← ATLAS `.st`, `#station-…`, `stationSel` default `'auction'`, Atlas filter chips |
| `ATLAS` (61: 28 `case`, 33 `rule`) | `{id, kind, st:[station ids or THEMES keys tax/logistics/data], t, b, c (what to check), v (V/S/U), year? (cases), img?, x?, story?, src:[[label,url]]}` | app, under, reel (via `__S`) | `id` ← CHECKS, FLOOR `.under`, `data-under` literals (flow ledger rows, clinic flags and notes, lens buttons), SYMPTOMS `.link ['under',id]`, REEL `under` refs, `#under-…` |
| `CHECKS` (10) | `[text, atlasId]` | under | — |
| `JOURNEYS` (6) | `{id, img, t, a, lot?, v, steps:[{y, place, who, p, usd?, note?}], src:[[label,url]]}` | under, reel | `id` ← REEL `journey` refs; `lot` → lot title |
| `VENUES` (5) | `{key: {n, country (short code), cities:[RESULTS city names], homeDest (DESTS key), cur, salesTax, salesTaxOn?, arr, arrCap?, arrMin? (the threshold in local money), arrPayer? ('buyer' or 'seller'), vatPrem, vatOn? ('total': on hammer and premium), impVat, impVatOn?, exp (what export does to the room's VAT, required when vatPrem > 0), note}}` | under, pulse | keys ← `flowModel`'s FX map, `HUBS[].room`, PRESETS, the Reel money card, the `'ny'` fallbacks in `flowForHub`/`venueForCity`; `country` is compared with `DESTS[].country` |
| `DESTS` (8) | `{key: {n, s (a column's short name), act (a sentence's phrase: "hanging it in London"), country, useTax, storage, note, impVat?, bonded?, insured?, defer?}}`, in display order: homes, storage, the loan | under, pulse, lab | keys ← `VENUES[].homeDest`, PRESETS, `FLOW` default, the Reel money card; `bonded` suspends the room's VAT as an export does, `insured` drops the insurance line (and the Lab's insurance carry), `defer` keeps a destination out of every ranking |
| `FX` | `{gbp, eur, chf, hkd}` | under | keys ← `flowModel` |

### `src/data_pulse.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `PULSE_SRC` (43) | `{key: [label, url]}` | pulse (through `PS`) | keys ← VITALS/SYMPTOMS `.src` |
| `PS` | `(key) => PULSE_SRC[key]` | pulse | — |
| `VITALS` (16) | `{id, l, v, d, dir up/down/flat, read, sub, s? (SERIES key), src:[keys], vf, unit?, img?}` | app, pulse | `id` ← FLOOR `.vitals`, `data-vital`; `s` → SERIES; `unit` is the drawer chart's suffix (`'bn'` when absent; today only `us` sets `'%'`) |
| `SERIES` | `global/auction/dealer/online/us: [[year, value, flag]]`; `shares: [[year, {us,uk,cn,fr}, flag]]`; `bands2025/cats2025: [[label, bn, change]]`; `museums: [[name, millions]]`; `nft: [[year, value, flag]]` | pulse | keys ← VITALS `.s`; `global` also feeds the ECG and its label; `dealer` and `nft` are plotted nowhere |
| `SYMPTOMS` (16) | `{id, t, read, ev:[[label,value]], prog, src:[keys], vf, link?:[kind, id] (go/under/story/hub/segment), img?}` | app, pulse, reel (via `__S`) | `id` ← `data-symptom` literals, REEL `symptom` refs, `#symptom-…` |
| `LONGVIEW` (39) | `{y, t, f?, vf, img?, x?}` | pulse | — (eras: <1987, 1987–2007, ≥2008) |
| `RECORDS2` (36) | `[artist, record, work, where-when, 2025–26, flag]` | pulse | artist slug matched against `ARTISTS` for a link; `.length` → "thirty-six artists" |
| `DISPATCHES` (12) | `{d (ISO), r (region), h, f, u, vf}` | pulse | `d` first/last give the section its range |

### `src/data_atlas.js`

| Constant | Shape | Readers | Keys referenced elsewhere |
|---|---|---|---|
| `REGIONS` | `{na, latam, uk, eu, ch, hkcn, jpkr, sea, gulf, africa, oceania}` → label | app, atlas | keys ← HUBS `.r`, LENS_REGIONS keys (both directions), `REGION_BOX` (atlas.js) for map zoom |
| `HUBS` (31) | `{id, room (VENUES key), n, c (country), r, tier 1–4, x, y (map units, 1000×507.2), share, role, presence:{s,c,p,b}, local:[], fairs:[], regime:{imp,sales,arr,aml,exp}, top?, galleries:[], shift?, pitfall?, vf, img?, src:[[label,url]]}` | app, pulse, atlas, reel (via `__S`) | `id` ← FAIRS/INSTITUTIONS `.hub`, LENS_REGIONS `.hubs`, SYMPTOMS `.link ['hub',id]`, REEL `hub` refs, `data-hub` literals, `LABEL_OFF`, `#hub-…`; `room` is the sale room Follow the money opens for the hub and for the lens (§3.8–3.9) |
| `COUNTRY_SHARE` (51) | `{countryName: pct}` | atlas | keys → WORLD `.n` |
| `REGIMES` (18) | `{j, strictExport (bool), dealerAml (bool), n, imp, sales, arr, aml, exp, vf}` | pulse, atlas, clinic | `j` ← LENS_REGIONS `.reg`; the Clinic's jurisdiction selects list every row and its `STRICT_EXPORT`/`NO_AML` sets are the two booleans |
| `SEGGROUPS` | `{fine, region, lux, other}` → label | app, atlas, reel (via `__S`) | keys ← SEGMENTS `.g` |
| `SEGMENTS` (24) | `{id, g, n, size, trend, dir, record, top?, moving:[], where, shift?, pitfall, vf, img?, src:[[label,url]]}` | app, pulse, atlas, clinic, reel (via `__S`) | `id` ← LENS_REGIONS `.segs`, SYMPTOMS `.link ['segment',id]`, REEL `segment` refs, clinic `segmentGuess` ids, `#segment-…` |
| `FAIRS` (33) | `{d, e?, n, city, hub, note?}`, in date order; a 2027 date is the fair's announced one, and an unannounced fair says so in `n` or `note` with the 2026 dates standing in; `e` is omitted for a single-day entry (the engines read `e||d`; the lint warns when `e === d`) | app, pulse, atlas | `hub` → HUBS; the last `e||d` ends the Atlas "year ahead" |
| `LENS_ROLES` | `{collector, advisor, specialist, banker, student}` → label | pulse | keys ← `LENS.role`, `forYou()` maps |
| `LENS_REGIONS` | `{regionKey: {n, hubs:[], reg, segs:[], cities:[]}}` | pulse, atlas | keys ↔ REGIONS; `hubs[0]` → `lensRoom()` |
| `INSTITUTIONS` (29) | `{id, n, city, c, hub, who, opened, arch?, size?, visitors, buys:[], fund, news?, vf, src:[[label,url]]}` | app, atlas | `id` ← `#inst-…`, `data-inst` |
| `INST_FACTS` (3) | `[label, value, url]` | atlas | — |
| `REPORTS` (12) | `{m (month 1–12), n, by, what, last, next, u}` | app, pulse, circle | — (sorted by distance from `NOW`'s month) |

### `src/data_world.js` and the inline NGA

| Constant | Shape | Readers | Notes |
|---|---|---|---|
| `WORLD_W`, `WORLD_H` | `1000`, `507.2` | atlas | the map's viewBox |
| `WORLD` (176) | `[{n (country name), d (SVG path)}]`, Natural Earth 110m in Robinson projection | atlas | `n` ← COUNTRY_SHARE keys; no generator script is in the repository, only the projection constants |
| `PROJ` | `{R, W, H, PLEN, PDFE}` Robinson constants | none | kept as provenance of the geometry |
| `NGA` (771, `page.html` line 91) | `{id, a, t, d, m, c, cl, p (provenance text: the main text whole, the notes cut past ~1600 chars), acc, y, img?, iw?, ih?}` | app | rebuilt by `tools/nga_subset.py` from `data/nga_ids.txt` + the two NGA CSVs; `a` feeds `ARTISTS`; `id` ← provenance drawers and nga.gov links |

**Engine-side constants that behave like data.** Most of the review's list has moved into the files above (`ORG_ALIASES`, `DEALERS[].key`, `HUBS[].room`, `VENUES[].cities`/`homeDest`, `DESTS[].country`/`impVat`, `ARTIST_DIED`, `REGIMES[].strictExport`/`dealerAml`, `HERO`, `FLOOR`, `VITALS[].unit`, `NEWS[].dt`). What remains in the engines, read by the lint by regex where it matters: `VIEWS`, the palette's section-name array, `PGROUPS`, `TYPE_ORDER`, `SCHED`, `TODAY`, `INTENTS`/`STATUS`, `DEFAULT_BIO` and the draft signature (app.js); `THEMES`, `FLOW` defaults, `PRESETS`, `stationSel` default, the `'ny'` fallback of `venueForCity` (under.js); `DUR` and the `cta` card's nav list (reel.js); `LENS` default, the `'ny'` fallback of `flowForHub`, the `linkButton` label map (pulse.js); `REGION_BOX`, `LABEL_OFF` (atlas.js); `CLINIC_FLAGS`, the risk increments and `segmentGuess`'s artist regex (clinic.js).

---

## 5. Invariants and tooling

`package.json` names the routine: `npm run build` (`python3 build.py`), `npm test` (`node test.js`), `npm run lint` (`node tools/lint_data.js --quiet`), `npm run globals` (`python3 tools/globals.py --no-tables`), `npm run audit` (`node tools/audit_runtime.js`), `npm run shots` (`node tools/shots.js`), `npm run ledger:check` (`python3 tools/nga_subset.py --check`); `npm run check` chains build → test → lint → globals and stops at the first failure, `npm run check:full` adds audit and ledger:check. Dependencies: `jsdom` (test), `axe-core` and `playwright` (dev; the audit and the screenshots). On this machine Playwright resolves from the global tools rather than `node_modules`, and Chromium is at `/opt/google/chrome/chrome` (`CHROME=…` overrides it for the audit, not for `shots.js`).

| Tool | What it enforces | Exit code |
|---|---|---|
| `node tools/lint_data.js` (`--quiet`, `--no-info`, `--json`) | Loads the thirteen data files in build order in a DOM-less `vm` sandbox (with the IMG JSON injected) and checks: purity (no DOM, no redeclared top-level name, no duplicate object key by source scan); unique ids per collection and across HOUSES/PLAYERS, unique lot titles and generated lot ids, unique REGIMES codes; every image id in `IMAGE_SITES` (incl. `HERO.img`) and every `img/…jpg` or `data-lb` literal in the engines exists in IMG and as both files; the `REFS` table of cross-references (§4, right-hand column) including every lot artist → `ARTIST_DIED`, `FLOOR` → VITALS/ATLAS, `HERO.acts` → stories, `HUBS[].room` → VENUES, `VENUES[].homeDest` → DESTS, `ORG_ALIASES` keys free of org ids, Reel refs by kind, SYMPTOMS links by kind, and the engine literals it collects by regex (`data-under/-symptom/-story/-hub/-segment/-ev/-vital/-go`, flow-ledger rows, clinic flags/notes/segment ids, `house:/venue:/dest:` keys in presets and the Reel money card, the `'ny'` fallbacks, `SCHED` keys, the default station, lens and flow); the `SCHEMA` of fields the engines dereference unguarded, with types incl. booleans and the deeper shapes (EVIDENCE tile fields `d`/`chg`/`by` for the keys `evTile()` is called with, `MARKET.verified`, `HERO`, `FLOOR`, `ARTIST_DIED` values, `VITALS[].unit`, `VENUES`/`DESTS` `country`/`cities`/`homeDest`/`impVat`, `DEALERS` four columns with a non-empty key, source-list shapes); `vf`/`v` ∈ {V,S,U}; ISO dates incl. `NEWS[].dt`, ranges, results after `TODAY`, upcoming before it; `http(s)` source URLs; string debris (`undefined`, `NaN`, `TODO`, stray `${…}` other than the eight count tokens). WARN: straight apostrophes, missing flags or sources where siblings have them, image coverage, caption honesty (`x` ↔ "itself"), `e === d` ranges, money formatting, mismatched country codes. INFO: orphans, lot cities outside the five rooms. Prints a NOTE when an engine regex stops matching. | 1 on any ERROR |
| `node test.js` | Loads `build/preview.html` in jsdom and polls every 100 ms (up to 10 s) until `window.__S`, `window.__REEL` and a drawn view exist, then clicks through every view, dossier, drawer, the palette, the Reel, Follow the money, the lens, the Clinic and the deep links, printing a log of counts and titles. Besides the absence of `jsdomError`/`console.error`/`window.error`/test exceptions it asserts: `<html lang="en">`, `#drawer` is a `<div>`, the Floor chip carries `MARKET.verified` and the hero heading is `HERO.h`, `#reel-0` clamps to card 1 and `#reel-999` to the last card with the hash rewritten, closing a drawer restores the view hash and, over a dossier, the dossier hash, and the directory, results and palette searches match `sotheby's`, `cezanne` and `christie's` (the palette also as a listbox with an active descendant). Since v21 it also pins the money model's rules (the resale right by payer, nationality and threshold; the fixed-dollar guarantee; the estate tax; a preset's and a sub-$100k hammer surviving other controls; ties in the room comparison), the Clinic's surname, undated and export cases, the limits register and its links, the composer's salutations (a hyphenated first name; no bracket or history-as-news in a draft), collector lots matched on whole words, the reader's date `NOW`, the provenance full scope, and that no code comment shows as text in any view or the Reel. The last line is `errors: none` or the list. | 1 on any error, assertion failure or boot timeout |
| `node tools/audit_runtime.js` (`--seed N`, `--verbose`) | Headless Chromium via Playwright over the preview: history around the Reel and the dossiers (a landed Reel closes without a new entry; Back closes a Reel onto its page; a linked Reel returns; a dossier keeps its back button and the Lab its scroll); no page errors across the 14 views (read from `VIEWS` in app.js) × 2 viewports × 2 themes plus 14 deep links and the theme toggle; no horizontal overflow on every view and four drawers at 320, 390 and 1400 px, and the masthead's tools clear of the nav at 1280–1920 px (each measured after the page has loaded and `window.__S` exists — before v21 these two checks measured a blank page and passed whatever it did); every deep-link kind resolves with its hash kept and a visible title (all ids for collections under 80, a seeded sample of 40 for lots, artists, people, and the Lab's instruments and limits areas, read from `src/lab.js` and `LIMIT_AREAS`: 475 links on 9 October); unknown hashes fall back to the Floor; keyboard reachability, Enter/Space activation, Escape, focus into/out of the drawer and trapping, hotkeys, Ctrl-K; axe-core critical+serious = 0 on every view in both themes, in drawers, dossiers, the Reel and a phone sample (45 contexts); reduced motion stops the Reel, the ECG and the board; a throwing `localStorage` still renders; performance is informational (WARN above 300 ms first render). Ends `all checks passed` or `FAILED`. | 1 on any failure; 2 when the preview, axe-core or Playwright is missing |
| `python3 tools/globals.py` (`--no-tables`, `--json`, `--src DIR`) | Reads the paste order from `build.py` (`DATA_ORDER` and the engine placeholders), so every engine pasted into app.js is scoped as **app**; tokenizes every source file and reports top-level declarations per file and scope, who uses them, same-scope collisions (fatal for `const`/`let`/`class`), cross-IIFE duplicates and shadowing, names never used by another file, the dependency matrix (forward references across files), the `window.__*` handles, and ALL-CAPS identifiers that resolve to no declaration (typos). | 1 only on a fatal collision |
| `python3 tools/nga_subset.py --check` | Rebuilds `data/nga_subset.json` from `data/nga_ids.txt` and the two NGA CSVs and compares byte for byte (8.9 s here); `--propose N` scores candidate objects; `--fetch` downloads the CSVs. | 1 if the output differs |
| `node tools/shots.js` | Desktop (1400×900) and phone (390×844) screenshots of the report calendar, the institutions block, two institution drawers and two hub drawers into `shots/` (git-ignored); reports page errors and horizontal overflow on six views. | always 0; errors are printed |

**Gaps between them** (none is checked by any tool today): the hard-coded dates and counts in engine prose listed in §3.3 against the data; the alignment of `VIEWS` with the palette's section-name array, `test.js`'s `views` list and `audit_runtime.js`'s `VIEWS`; the `FEES` prose against `SCHED`; `segmentGuess`'s artist regex against SEGMENTS; the published source on the artifact against the working tree (REFRESH.md's `## Versions` ledger is the manual record; nothing compares them); that every `window.__S` member is used and that the reel.js header lists exactly the exported set; the `DEFAULT_BIO`/signature text; that `fetch_images.py`'s manifest URLs still resolve (only needed for new pictures). The build's regex fallback re-opens the count gap when Node is absent, and a data file that fails to evaluate still builds (§2). `test.js` asserts the handful of values above and otherwise exercises paths, so a rendering that silently shows "undefined" passes it unless the lint's schema catches the missing field.

---

## 6. Publish model and the scheduled refresh

**One artifact, three kinds of published file.** The artifact at the URL in `REFRESH.md` holds `index.html` (the page), `img/<id>.jpg` and `img/t/<id>.jpg` for all 117 pictures (234 files, published once and kept across republishes because a publish only adds or replaces the paths it names), and the source tree under `src/`. The map in REFRESH.md §1/§4 publishes the whole repository except what is generated or refetchable: `src/REFRESH.md`, `src/README.md`, `src/ARCHITECTURE.md`, `src/build.py`, `src/test.js`, `src/package.json`, `src/images_manifest.py`, `src/fetch_images.py`, `src/tools/{lint_data.js, audit_runtime.js, globals.py, nga_subset.py, shots.js}`, `src/audit/{data_integrity, runtime_audit, architecture_review}.md`, `src/src/<every file of src/>`, `src/data/{images_meta.json, nga_subset.json, nga_ids.txt}`. Not published: `node_modules/`, `package-lock.json`, `.gitignore`, `build/*.html`, the two NGA CSVs, `data/raw_img/`, `shots/`. **State on 5 October 2026, 23:00:** the live version was still `1791249705-065e` (259 files: the page, the pictures and the pre-v14 snapshot of `src/` — no `tools/`, `audit/`, docs, `package.json` or `nga_ids.txt`; `src/src/app.js` 108 KB against 116 KB locally), so the next publish must send the full map, and until it does the refresh session (below) cannot run the tools and REFRESH.md's ledger entry for v14 describes the intended state, not the published one. The rule in REFRESH.md is that **every session that edits the tree republishes the source map**, page changed or not.

**Local repository.** The tree is a git repository with one commit (`8ae951c`, "Subhasta v14 baseline: sources, tools, docs, pictures", 272 files) and no remote. `.gitignore` excludes `build/*.html`, `build/files_*.json`, `data/raw_img/`, the NGA CSVs, `data/nga_subset_raw.json`, `data/nga_dl.log`, `data/contact*.jpg`, `shots*/`, `__pycache__/`, `node_modules/`, `*.log`; `build/img/` (the 234 published pictures) **is** tracked. Nothing compares the artifact's `src/` with HEAD; REFRESH.md's `## Versions` table is the hand-kept ledger of which artifact version carries which source state, and a refresh session must stop when the page's footer counts or the Floor's verification date disagree with its latest row.

**Content types.** `.js`, `.css`, `.md`, `.json`, `.txt` and `.jpg` are served by extension; `.py` files and `page.html` must be published with an explicit `{"from": …, "contentType": "text/plain"}` or the whole publish is refused (REFRESH.md §4); an HTML file in `files` would otherwise be served as a page of its own.

**Capabilities.** The declaration (§3.12) is stored on the artifact; a republish must omit `capabilities` to carry it forward (an empty object would revoke everything, a partial object would replace the whole set).

**The scheduled refresh** runs on the 1st of each month (from December 2026; the 3rd before) in a fresh cloud session: read the published `src/…` files from the artifact (REFRESH.md §1), reassemble the layout (`src/src/*` → `src/`, `src/data/*` → `data/`, `src/tools/*` → `tools/`, `src/audit/*` → `audit/`, the rest to the root), check the `## Versions` ledger, `npm install`, `npm run check`, edit the dated collections by the rules of §3 (incl. `MARKET.verified`, `HERO`, `FLOOR`, `ARTIST_DIED` for new artists, `room` for new hubs, `strictExport`/`dealerAml` for new jurisdictions, `dt` for new wire items), `npm run check` and `npm run audit` again, publish `build/rostrum.html` to the same URL with `root` = the project and `files` = the same source map so the next run inherits the edits. Because the refresh session only has what is published, anything left out of the `files` map is unavailable to it.

---

## 7. How to add things

Each list is in the order the edits should be made. Finish every one with `npm run check` (build, test, lint, globals), and `npm run audit` before publishing.

**A new lot (a sold work).**
1. `src/data_more.js` → `RESULTS_MORE` (or `data_market.js` → `RESULTS`): `{artist, title, year, price, house, city, date, cat, rec:[…], note}`; `price` in USD millions with premium; `house` a HOUSES id; `cat` in CATS; `date` ISO and not after `TODAY`. The title must be unique across both lists (titles are keys everywhere; the generated id is `slug(surname-title)` and is the deep link). Keep one record per line starting `{artist:'` so the build's regex fallback still counts it.
2. `src/data_market.js` → `ARTIST_DIED[artist]` if the artist is new: the year of death, `null` for a living artist, `false` for an object that is not an artist's work. The lint fails without it; Follow the money reads it for the resale right.
3. If `city` is not one of the five sale rooms' `VENUES[].cities`, "Follow the money for this lot" assumes New York (lint INFO); add the city to the right venue if it belongs there.
4. If the chain is known: `CHAINS[title] = [[when, who, price?], …]` in `data_more.js`; `pricePath` needs a parseable `$…m/bn/k` and a year in each step it should plot.
5. A picture: `LOTIMG[title] = {i: <IMG id>, x: true if it is the lot, n: 'The lot itself: …' | 'Related: …' | 'Illustration: …'}` in `data_reel.js` (only ids already in IMG; add one with the image recipe below).
6. Optional Reel card: `REEL` entry `{k:'lot'|'path', ref: title, i?, kick, big?, sub}`; mind that insertion shifts later `#reel-N` links and `HERO.acts[].reel`.
7. If it was announced in `UPCOMING`: remove that entry, its `UPIMG` key, any REEL `up` card and any `HERO.acts[].up` referring to it (indices shift).
8. A new house: a `HOUSES` record first (plus `TIMELINES`, `HOUSEIMG`, `ROUTES` as available) and, if its premium should be computable, a `SCHED` entry in `app.js` and a `FEES` entry in `data_market.js`.

**A new hub.**
1. `src/data_atlas.js` → `HUBS`: `{id, room, n, c, r (REGIONS key), tier, x, y, share, role, presence:{s,c,p,b}, local:[], fairs:[], regime:{imp,sales,arr,aml,exp}, top?, galleries:[], shift?, pitfall?, vf, img?, src:[[label,url]]}`; one line, column 0, `{id:'`; `room` is the VENUES key Follow the money opens for it (lint ERROR when missing or unknown); `share` a string, empty if none; `x`/`y` are map units in the 1000×507.2 Robinson box — place them relative to a neighbouring hub (there is no projection helper in the repo).
2. `LENS_REGIONS[r].hubs` (so the lens can show the room; the first hub of a region is the lens's default sale room) and `cities` if the hub's city should pick up calendar entries.
3. `FAIRS` entries with `hub: id`; `INSTITUTIONS` with `hub: id` as applicable; `COUNTRY_SHARE` if the country is new and has a WORLD polygon.
4. `src/atlas.js` `LABEL_OFF` for a label offset if the default collides.
5. Optional: a `REEL` `hub` card; a `SYMPTOMS[].link = ['hub', id]`; `REFRESH.md` §3.5 if the hub has a marquee week.

**A new jurisdiction.** `src/data_atlas.js` → `REGIMES`: `{j, strictExport, dealerAml, n, imp, sales, arr, aml, exp, vf}`; both booleans are required (the Clinic builds its sets from them; the lint's SCHEMA checks the type); the Clinic's two selects list every row automatically. `LENS_REGIONS[].reg` may point at it.

**A new vital sign.**
1. `src/data_pulse.js` → `PULSE_SRC` entries for its sources; `SERIES[key] = [[year, value, 'V'|'S'], …]` if it should have a sparkline and chart.
2. `VITALS`: `{id, l, v, d, dir, read, sub, s?, src:[keys], vf, unit?}`; `unit` only if the drawer chart's suffix is not `bn`.
3. If it should appear on the Floor, put its id in `FLOOR.vitals` (`data_market.js`); update "sixteen readings" (pulse.js 47) and "all sixteen vital signs" (app.js 188).
4. `REFRESH.md` §3 (which report refreshes it). The palette indexes it automatically; there is no `#vital-…` deep link.

**A wire item.** `src/data_market.js` → `NEWS`: `{d (display), dt (ISO, not after TODAY), o, h, s, u}`; the Signals view derives its date range from `dt`.

**The front page.** `HERO` in `data_market.js`: picture from the registry (`img`, `alt`, `fp`), an honest `cap`, `k`, `h`, `p`, and one to three `acts`, each `{t}` plus exactly one of `reel` (card index), `up` (UPCOMING index) or `story` (id). `FLOOR.vitals`/`FLOOR.under` pick the two teaser strips. `MARKET.verified` is the date the figures were last checked.

**A new Reel card.**
1. Confirm the referent exists (a lot title, UPCOMING title, story id, SIGNALS title, treaty `work`, EVIDENCE key, ATLAS id, JOURNEYS id, SYMPTOMS id, HUBS id or SEGMENTS id).
2. `src/data_reel.js` → `REEL`: `{k, ref, i?, kick, big?, sub?}`; `i` is optional for kinds whose referent carries an image (lot/up via LOTIMG/UPIMG, under, journey, symptom, segment). Position = card number; keep 36–42 cards; check `HERO.acts[].reel` still points at the intended card.
3. A new *kind* needs: a `DUR` entry and a branch in `card()` (reel.js), a watermark word in the `wm` chain (reel.js 36), a `REEL_TARGET` entry in `tools/lint_data.js` for its ref, and the kinds list in `REFRESH.md` §3.7.

**A new view.**
1. `src/page.html`: `<section class="view" id="v-<id>" aria-label="…">` inside `<main>`; a `<button data-v="<id>">` in the nav if it should be in the masthead.
2. `src/app.js`: add the id to `VIEWS` (position = hotkey, 1–9 only) and its display name at the same position in `buildIndex()`'s section-name array (line 456); add `<id>: render<Name>` to `RENDER`; write `render<Name>()` that fills `#v-<id>` and binds what it uses (`bindLinks`, `bindTips`, `bindLightbox`, …); if the view needs to exist before `initCaps`, pre-render it in `start()`.
3. `src/style.css`: a section for its classes.
4. `test.js` (`views` list and a smoke interaction), `tools/audit_runtime.js` (`VIEWS`), the `go` label map in `linkButton` (pulse.js 33) if symptoms should link to it, the Reel `cta` card's nav list (reel.js 35) if wanted. The lint reads `VIEWS` by regex and will accept `SYMPTOMS.link ['go', id]` automatically.

**A new image.**
1. Check it is public domain and decide its honest relation to what it will illustrate.
2. `images_manifest.py` → `IMAGES`: `("<id>", "<artist>", "<title>", "<year>", "<collection>", "<direct URL>", "<x% y%>")`; ids are `artist-work` slugs; the `src` field recorded in the registry is the `owner/repo` of the URL.
3. `python3 fetch_images.py` (needs Pillow, curl and network): downloads into `data/raw_img/<id>.bin` (cached), writes `build/img/<id>.jpg` (≤1600 px, q82) and `build/img/t/<id>.jpg` (≤480 px, q78), and *merges* the fetched records into `data/images_meta.json`: an entry whose download fails keeps its previous record, and the script exits before writing if the manifest no longer lists an id that the registry holds. Commit the JSON and the two JPEGs; the lint requires `a t y c fp avg`.
4. Reference the id from data: a collection's `img`, `LOTIMG`/`UPIMG`/`HOUSEIMG` `.i`, `STORYIMG`/`SIGIMG` value, `REEL[].i`, `HERO.img`, or an engine literal.
5. `npm run check` (the lint checks IMG, both files, caption honesty).
6. On the next publish add `"img/<id>.jpg": "build/img/<id>.jpg"` and `"img/t/<id>.jpg": "build/img/t/<id>.jpg"` to the `files` map once; they are kept thereafter (REFRESH.md §4).

---

## 8. Known limitations and risks

- **One 1.6 MB document.** First paint waits for the whole document to parse (first contentful paint about 340 ms on a desktop, longer on phones); the levers are `data_world.js` path precision and the 728 KB NGA JSON. There is no code splitting, no minifier and no source maps; errors in the published page point at line numbers of the concatenated script.
- **Globals and a shared block scope.** Every data constant is a true global; the nine app files share one scope, so a new top-level `const` in `pulse.js` can collide fatally with one in `atlas.js` and only `tools/globals.py` or loading the page will tell. Data files must never touch the DOM (the lint checks) or reference a later file at top level; an engine's top-level statement may use only what app.js declares above the placeholders (the comment there says so).
- **Regex-read engine constants.** The lint's view of `VIEWS`, `SCHED`, `DUR`, the FX map and the engine literals depends on exact source formatting (`const X=[`, `data-under="…"` with a literal id); a reformatting that is valid JavaScript can make a check fall back to its built-in default (the lint prints a NOTE). The build itself evaluates the data, but its regex fallback (Node absent) has the same dependence on `{id:'` at column 0.
- **Content Security Policy of the host.** The artifact host blocks external `fetch` and external images (stated in the project brief; not re-tested here), which is why every figure is inline data and every picture a same-artifact `img/` file; the only cross-origin resource is the Google Fonts stylesheet, and if it fails the stacks fall back to Georgia/Arial/Menlo. Behaviour is attached with `addEventListener` throughout (one `onclick` property in `clinic.js`), never with HTML event attributes.
- **Capabilities are optional.** `initCaps` requests the four together; a host that serves none still takes one timeout (about 10 s) to settle, during which the Salon shows "Loading the board." and the pipeline is empty.
- **Database rules protect the roster and the board.** Each member writes only their own card and their own board document, and the owner can write all, so the owner can remove any post; `data/users/<uid>/…` is private; nothing is encrypted and shared data is untrusted input (every string is passed through `esc()`).
- **Dated prose in the engines** must be refreshed by hand: the list in §3.3 (REFRESH.md §3 step 1b). Counts that are derived (`words(X.length)`) cannot drift; the spelled-out "sixteen", "twenty-four", "ten" and "six" can.
- **Heuristics that look like data.** `segmentGuess`'s name lists; `openCollector`'s match against lot notes and chains (whole words since v21; a record of two people, "Liu Yiqian and Wang Wei", is two names, a family-name-first name matches only whole, and a surname two collectors share needs the first name; a record may list its lots instead, `COLLECTORS[].lots`); `openSegment`'s first-word match against people's remits; `imgsFor`/`ngaFor`'s surname matching for artist pages; `venueForCity`'s New York fallback for Online, Stuttgart, Dallas and Beijing lots; the palette's section names parallel to `VIEWS`. Each is an engine literal that a data edit can silently invalidate.
- **Hash state is partial.** Drawers for upcoming lots, evidence, provenance records, vitals and the lens are not addressable; the deep-linkable drawers hand the hash back on close and replace rather than push, so Back skips them; `#reel-N` is clamped on the way in, but the Reel's own Previous from card 1 wraps to the last card. Closing a Reel that was landed on replaces its address with `#floor`; a Reel address typed while the Reel is already open is treated as a landing.
- **Share links name the page's own address.** "Copy link" buttons and the Reel's share copy `location.href` with a hash. Inside the artifact host that address may be the frame's, not the claude.ai link a reader would share; the claude.ai link plus the hash is the reliable form, and the copy says nothing about who can open it (the artifact is private until its owner shares it).
- **The reader's date and the terminal's.** `TODAY` is the date the data speaks for ("as of"); `NOW` is the later of `TODAY` and the reader's local date and decides what is still upcoming. A lot whose sale date has passed is shown as "offered; the result comes with the refresh" until the next refresh adds the result: the page never invents one.
- **The published source can lag the repository.** The refresh runs from the artifact's `src/…`, so unpublished local edits are invisible to it and would be overwritten by the refresh's own republish; on 5 October the artifact still carried the pre-v14 snapshot (§6). The `## Versions` ledger and the republish-after-every-session rule are the only guard; no tool compares the two.
- **Third-party image sources.** `images_manifest.py` points at files in other people's GitHub repositories; they are needed only to add or regenerate pictures, and the public-domain status rests on the manifest author's check, not on a licence file.
- **Personal defaults.** The Desk's signature and `DEFAULT_BIO` name the owner; the bio is editable in the page, the signature is not.

## 9. The globe, the flows layer, currency weather and the Circle (October 2026)

**Files.** `src/globe.js` (engine, pasted at `/*__GLOBE__*/`), `src/globe.css`; `src/data_globe.js` (generated: `GLOBE_DOTS` = `[lon, lat, countryIndex]` × 3,031 at 2° spacing, `GLOBE_COUNTRIES` = 177 Natural Earth names, `GLOBE_META`), regenerated by `python3 tools/globe_dots.py` (stdlib; downloads Natural Earth 1:110m admin-0 GeoJSON once from raw.githubusercontent.com into `data/raw_geo/`, which git ignores; guarantees a dot at every hub); `src/data_flows.js` (`RATES`, `FXSERIES`, `PLACE_LL`, `COUNTRY_LL`, `FLOW_SRC`, and the empty-for-now `TRADE`, `CORRIDORS`, `ATTENTION`); `src/circle.js` (pasted at `/*__CIRCLE__*/`), `src/circle.css`, `src/data_circle.js` (`CIRCLE`: `offer`, `tiers`, `personal`, `invite`, `why`, `brief`, `close`). `HUBS` gained `lon`, `lat` (the city), `momentum` (−2…+2, the editor’s reading of the hub’s year) and `why` (one line).

**The globe** (`renderGlobe(el)`, called by `renderAtlas()` into `#globe-sect`). A Canvas orthographic projection with devicePixelRatio scaling, max 620 px; the land is the dot mask tinted by `shareTier(COUNTRY_SHARE[name])` (the flat map’s five tiers), back-face culled, dimmer towards the limb; hubs are beacons sized by tier with a soft glow; graticule every 30°. It turns once in about 90 s and stops on hover, focus, drag, a hidden tab, off-screen (IntersectionObserver) and under `prefers-reduced-motion`; the frame loop runs only while something moves. Modes (`GLB_MODES`; a mode with no data is not offered): **Share** (the reading line and top-six bars computed from `COUNTRY_SHARE`), **Momentum** (beacons tinted verd-gilt / ink / claret by `momentum`; rising and cooling lists with `why`), **Journeys** (the six `JOURNEYS` of data_under.js drawn stop to stop as lifted great circles through `PLACE_LL`; a step whose place is blank, `private` or `unknown` is skipped; `Geneva / Monaco` resolves to Geneva and `Vienna → Los Angeles` to its destination; hovering a row lights one path, labels each place once with its years and flies the globe to the path’s centroid; the row shows first and last reported price and the multiple), **Flows** (arcs for `CORRIDORS` between `COUNTRY_LL` points; hidden while `CORRIDORS` is empty) and **Calendar** (beacons pulse for hubs with a `FAIRS` date within 45 days). Keyboard: the canvas is focusable (`role="img"`, arrow keys turn it), and every beacon has a button twin in the panel’s hub list. jsdom has no canvas: the panel renders and the sphere is omitted, which is what `test.js` exercises. Test hook: `window.__GLOBE = {mode, journey, rotateTo, hubAt, project, state}`.

**The flows layer.** Everything in it comes from an API called at refresh time — the page itself cannot fetch (the artifact host’s CSP). Working today: the ECB reference rates through Frankfurter (`RATES`, spot; `FXSERIES`, month-end fixings Sep 2025 → 8 Oct 2026). Not reachable from the cloud session in October 2026, so the collections are empty and their modes hidden: UN Comtrade’s free preview (HTTP 403 → `TRADE`, `CORRIDORS`), the Wikimedia REST page-view API (blocked → `ATTENTION`), the US Census trade API (now requires a key). The engines code against the documented schemas, so filling a collection lights its mode without an engine change. `FX` in data_under.js (US$ per unit, read by `flowModel` for the London, Paris, Geneva and Hong Kong rooms) must stay within 1.5% of `1/RATES.rates[…]`; the lint enforces it.

**Currency weather** (`fxWeather()` in pulse.js, a section of the Pulse before the symptoms). From `FXSERIES`: the two largest moves of the dollar against GBP/EUR/CHF/HKD since the first month, what a 10m hammer in the biggest mover’s room costs an American buyer now and then, what a $10m New York lot costs a Geneva buyer in francs, and a note when the Hong Kong dollar sits at the weak edge of its 7.75–7.85 band; four cards with the rate, the move (neutral colour: a stronger dollar is good for one side and bad for the other) and a sparkline of the dollar cost of 10m units.

**The Circle** (`#circle`, the thirteenth view; masthead, palette, Reel closing card). The offer (three tiers from `CIRCLE.tiers`: Reader, free; Private and Desk, on request — no prices are invented), why Subhasta (six claims whose counts are computed from the data and whose buttons resolve through the usual `data-*` binders), the request for an invitation, the Brief and a closing line. **Request an invitation** resolves `claude.use('comments')` on the click and calls `openComposer({element: section})`, so the request reaches the owner as a comment anchored to the section; the artifact therefore declares `comments: {composer_only: true}`. Without the host (file://, or a viewer who cannot comment) a prepared two-line request is copied to the clipboard and the page says how to send it. **The Brief** (“The Subhasta Brief · <Month Year>”) is rendered from the data on every load — lead from `HERO` and the newest `DISPATCHES`, vital signs from `FLOOR.vitals` plus two, three diagnoses, the next eight dates from `CALENDAR` + `FAIRS`, six dispatches, the sources used, and `MARKET.verified` in the footer; Print (a `body.print-brief` class and `@media print` rules show only the brief), Copy as text, and Save as .md through `downloads` (clipboard fallback).

**Lint rules added** (tools/lint_data.js): HUBS `lon`/`lat` in range, `momentum` integer −2…+2, `why` present; `GLOBE_DOTS` ≥ 1,000 well-formed dots with valid country indices, WARN for `COUNTRY_SHARE` names with no dots; every flows record cites a `FLOW_SRC` key and carries V/S/U; `CORRIDORS` endpoints have `COUNTRY_LL` points; `ATTENTION` series match the month count; `FX` within 1.5% of `RATES`; `FXSERIES` months ascending `YYYY-MM`, one date and one positive rate per month per currency, WARN when it ends before `RATES.asof`; `PLACE_LL` entries are `[lon, lat]`; every named `JOURNEYS` place resolves through `PLACE_LL`; `CIRCLE.tiers` non-empty, each named and listing what it includes. **test.js** asserts the globe’s modes, one journeys row per journey and a reading that names Salvator Mundi and Geneva, the momentum list, four currency cards and the Geneva buyer’s line, the Circle’s tiers, invitation and brief with no unreplaced token, and the Reel’s closing card linking the Circle.


## 10. The Lab: measures computed from the data (October 2026)

**Files.** `src/lab.js` (engine, pasted at `/*__LAB__*/`), `src/lab_prov.js` (the provenance reading, pasted at `/*__LABPROV__*/` right after it), `src/lab_hands.js` (instrument five, pasted at `/*__LABHANDS__*/` after that), `src/lab.css` (appended after `circle.css`), `src/data_bench.js` (generated: `BENCH`) by `python3 tools/benchmarks.py` (stdlib; S&P 500 total return and price index from Shiller's data extended with FRED, gold from the World Bank series, US CPI-U from BLS, all through the ODC-PDDL `datasets/*` repositories on GitHub; annual averages of monthly values, 1871 to the current year; `meta.through`, `meta.months`, `meta.missing`, `meta.vf` = S, `meta.note`; `src` per series). The view is `#lab` (the twelfth masthead item); `#lab-<instrument>` opens it at `returns`, `roundtrip`, `structure`, `provenance`, `hands` or `confidence` (`route()` scrolls to the section). `LAB_INSTR` names the six for the chips, the palette (`k: 'Instrument'`, built from it with a few search words each) and the Circle's `['lab', instrument]` link kind. Coming back to the Lab redraws the round trip (`go()` calls `labRedraw`), because it reads Follow the money's shipping and imported box. Nothing in the Lab is typed data: every figure is computed at render from the constants, so it moves when the data does.

**1. Returns** (`labPairs()`, `labRetStats()`). A holding period is two consecutive priced points of the same work at least a calendar year apart: `CHAINS` read exactly as `pricePath` reads them (a price for several works, `GROUP_PRICE`, is skipped in both), closed by the published result unless the chain already holds that sale, then `JOURNEYS` steps with a numeric `usd`. Each period gets its nominal CAGR, the real rate (deflated by `BENCH.cpi`), and the S&P 500 total return and gold over the same years (`labB(k, year)`; a year after the series takes its latest value). The figures are the median, the share that beat the S&P 500 and the median margin; the notes name the survivor bias. `labBootMedian()` gives the median a 90% interval from 2,000 resamples of the periods with a fixed seed (mulberry32, seed 1933), so every reader sees the same interval; the reading says it measures sampling noise only, not the survivor bias. Sort state: store key `lab.ret`.

**2. The round trip** (`labRtModel()`). Entry = Follow the money's buyer total for the same inputs (`flowModel`, so the two can never disagree; `test.js` checks it to the dollar); a yearly carry of insurance on the replacement value plus storage (`DESTS[].storage` unless the reader types one); exit hammer = hammer × (1 + g)^T with g defaulting to the median of instrument one; proceeds after the seller's commission and any resale right. Net IRR and the break-even growth rate come from bisection on the yearly cash flows; the waterfall and the comparison with the S&P 500, gold and CPI over the last T years are inline SVG. `labRtScen()` runs the same round trip at each repeat sale's own rate: a dot per period on one axis of net return (`labRtScenSVG`, the loss and the beat in the validated chart pair, the middle in the muted ink; the axis stops at twice the upper quartile or 25%, a dot beyond it sits past the edge with its value). Only periods that began within a factor of ten of the hammer (`LAB_LIKE`) are counted in the reading; the others are hollow rings. The reading says it shows spread, not odds. A destination that insures (`DESTS[].insured`, the museum loan) carries no insurance. The break-even grid (`labRtGrid()`, `LAB_GRID_H` × `LAB_GRID_T`: six hammers from $0.5m to $100m, six holds from one to twenty years) is cached on everything the break-even depends on, including the two settings the round trip takes from Follow the money (`FLOW.imported`, `FLOW.ship`); its reading compares two sizes at the hold on screen and two holds at the hammer on screen, and says why size helps (the house's tiers fall, or the premium is one rate and only the fixed sums weigh less). Inputs persist in store key `lab.rt`.

**3. Structure** (`labStructure()`). Herfindahl–Hirschman index of the big three (`MARKET.bigThree`, by year) and of the countries (`COUNTRY_SHARE`), the top-four share, the price-band split of value against lots, the Gini coefficient and top-ten share of the terminal's own marquee lots, and concentration across named artists: the lots with `ARTIST_DIED[artist] === false` (a watch, a car, a dinosaur) are left out and named by category, the five largest artists' shares are rounded by largest remainder so they add up to the headline (`labRound`), and the bars give value by artist and by decade of sale. An Italian "da" name goes by its first name (`labSurname`: Leonardo, not da Vinci).

**4. Provenance, 1933 to 1945** (`labpRead()`, cached). The 771 NGA histories are read the way the Gallery writes them. The main text is everything before the notes (the last `[1]` after the closing full stop); `tools/nga_subset.py` now never cuts the main text, only the notes (53 records changed in October 2026). Entries split at semicolons outside brackets (a direct transfer) and at full stops between sentences (a break: the link is not known; abbreviations and initials do not split; a footnote marker with no delimiter before a new owner is read as a break). A bracketed lifespan gives a year of death; other bracketed text is set aside. A change of hands is dated by its entry's own year, by the dated sale straight before it, by the death of the owner before an heir, or by an earlier owner's "until"; "by 1927", "in 1908" or "1940–1949" after a name, "as of", "until at least" and "probably until" only bound it, and the Gallery's own entry takes the accession year (the Widener formula, "by gift through power of appointment", is read as that entry when the text never names the Gallery). **Scope**: works made before 1946 (`n.y`) that reached the Gallery after 1932, the American Alliance of Museums' scope, less custody (an institution, a hospital or a church included, that held the work from before 1933 until the Gallery took it). From the owner of 1933 (the last entry acquired or known to be held before 1933; failing that the first holder named) the chain is walked forward: **accounted for** when it stays unbroken to the first change after 1945, or to the Gallery, and every change in between is dated or passes within a family — an inheritance, a gift to a relative, "Mrs. <the owner's name>", the heir at the end of a descent (`state` `held`, `dated` or `family`); a holder documented only "until at least" or "probably until" a year leaves what follows open; otherwise **partly accounted for** when the main text names any year 1933–45, **quiet** when it names none. Each row also carries where the work starts the period (`LABP_PLACES`, countries as they were in 1933, walking back up to three linked entries no older than 1870) and the entry where the chain opens. Output: six figures, a country table and a table of the Ledger's dealers and houses (`DEALERS` through `dealerMatch`, those named in at least five histories in scope, with a base row for the whole scope; a name is where research would look, not a finding about the firm), the artists with the most open histories, the research-term families, the open list (quiet, partly, both; country, artist and dealer selects; sixty rows when narrowed) and a CSV of every open history with the names it carries. The counts beside the artists and the names are open histories of both kinds, so a select lists both kinds; a row of either table clears the other two filters, so the list is exactly what the row counts. The Ledger's dealer filter reads the same main text with the same matcher, so a dealer with "Open in 1933–45" there lists what the Lab counts (`test.js` checks it). The reading also feeds the Ledger (`lstate.prov` filter, `ledgerChip`), the provenance drawer (`labpNote`, with a way back to the Lab), the Clinic (a base rate for the named artist, information only) and the Circle (`labPeriods`, `provThrough`, `provOpen` tokens; the hands instrument adds `holdings` and `ownMedian`). Test hook: `window.__S.labpRead`. Eighteen chosen histories are pinned in `test.js` as regression readings. An independent second reading in October 2026 (48 histories, 45 drawn at random, read blind) agreed with 46 of them; the fixes that followed resolve both disagreements and the corpus cases it ranked most serious, and those are among the pinned readings.

**5. Hands** (`labhRead()`, cached; `src/lab_hands.js`). Reads the entries `labpRead()` keeps on every row (`r.E`). The holder of an entry is the party after its last "to", "by", "for" or "with" outside parentheses (not a date, a price or "by inheritance"; not the partner of a joint account), else the entry's subject; in parentheses a dealer (the Gallery's convention), unless an auction house; an auction entry is a sale; a museum (and the Hermitage, a library, a church, a hospital) an institution; a consignment, an approval or a deposit an agent, through which the owner keeps the work. A holding runs from a dated acquisition to the next dated change of hands through known links, past agents and continuations (an estate, the owner's own trust or foundation, dated or not, `labpOwnFoundation`; the artist's estate is the artist's; a consignment that came back). A holding "by descent" with no year of its own is set apart as a family's. It ended in a sale, with heirs, with the Gallery, with another museum, or otherwise. Output: the reading, six figures (holdings, the collector's and the dealer's median hold with the middle half, how collectors let go), the table by era of acquisition (the last era, cut short by the present, is left out of the reading's comparison), hands before the Gallery by when the work was made (entries before the Gallery's own), and who sold to the founders: back from the Gallery past continuations, agents and heirs to the donor's entry, every link known; the dealer named in it ("through", "from", "by … for"), else the dealer straight before it, or an agent the donor bought through; the last firm of a joint entry; names folded by `labhKey`, the lineage's own names and `LABH_ALIAS`; the collection from the credit line (`LABH_FOUNDERS`, the Corcoran first). A flow chart (`labhFlowSVG`: the eight busiest dealers, collections ordered by the weighted rank of their dealers), a table of every flow and a CSV of every holding. A second reader in October 2026 sampled 40 holdings (33 clean, the systematic splits since fixed: dated deeds to the owner's trust, consignments, the Hermitage), 20 supply rows (17 right, the walk since rewritten) and 10 hand counts (7 right, since fixed). Test hooks: `window.__S.labhRead`, `window.__S.labhHolder`; nine holder readings are pinned in `test.js`.

**6. Confidence** (`labFlags()`, `labUrls()`, `labDated()`). Every V/S/U flag in the data counted by section and collection (the totals must equal the sums; `test.js` checks both ways), the distinct source addresses and hosts, and the dates the terminal depends on.

**Rules that changed with the Lab.** `REGIMES[].expAge` / `expBefore` give each strict export regime its own threshold, which the Clinic reads through `exportCutoff()` (Korea before 1946, China 1911, Italy 70 years, the United Kingdom 50, default 50). `VENUES[].impVatOn: 'total'` (Paris) charges import VAT on hammer plus premium in place of VAT on the premium; `VENUES[].vatOn: 'total'` (Geneva) charges the room's VAT on hammer plus premium (Phillips' Geneva guide); `VENUES[].exp` is the phrase the ledger prints for what export does to the room's VAT, on the house's terms. **Lint rules added**: `BENCH` (contiguous years, positive values, series long enough for `TODAY`, sources, `meta`), `expAge`/`expBefore`, `impVatOn`, every `CIRCLE.why` link kind and target, and a `CALENDAR` link that names another city or house than its entry (an error: one such link survived from v14 until this pass).

## 11. v21: the model's rules, history, and a register of what the models leave out (October 2026)

**The limits register.** `LIMITS` (23 entries) and `LIMIT_AREAS` (seven: money, lots, returns, provenance, clinic, data, market) in `src/data_circle.js`: `{id, area, t (one line), b (a short paragraph; may carry the Circle's tokens, `{nga}` and the like), at: [kind, target]}` where `at` is where the limit bites (`go` a view, `lab` an instrument, `under` an atlas entry). `labLimitsHTML()` renders them inside instrument six ("How much is verified"), grouped by area with `#lab-limits-<area>` anchors; `limLink(area, label)` writes the link the notes use — under Follow the money's ledger, the lot's fee check, the Hammer's dek, the Lab's returns and round-trip notes, the provenance reading, the Clinic's notes and the Pulse's global chart. The lint checks a unique id, a known area, `t`/`b` present, an `at` whose target exists and the shape of any source pair. A limit is a statement of what the model does not do, never an estimate of its effect.

**The money model's rules** (§3.9): the resale right by room, payer, threshold, term and nationality (`ARTIST_NATION`, `ARR_NATIONS`, `VENUES.arrMin`/`arrPayer`; the ATLAS entries `ukarr` and `frarr` carry the sources: gov.uk, SI 2006/346, the Phillips Paris guide, the CJEU's C‑41/14 and its French aftermath); the estate tax on the whole price; a guarantee fixed in dollars in the sensitivity strip; the subsidy note; presets in their room's money; a $100k–$2bn slider that is read only when it moves.

**The Lab.** Provenance leads with the American Alliance of Museums' full scope (`covered`: the date criteria, a change of hands the text cannot rule out, and a start in continental Europe or no place named): 184 histories, 20 accounted for (11%), 94 partly, 70 quiet. The date criteria follow (578, 61% accounted for), and the reading says why the share differs as two groups that do not overlap: 235 histories with one owner throughout, and 159 more that start outside continental Europe (132 in the United States, 22 in Britain, 5 elsewhere). A scope select (`#labpScope`) switches the tables between the two. The round trip's default growth is like for like: the median of the repeat sales that began within a factor of ten of the hammer in today's money (`labReal0`, CPI-deflated starting prices; `labLike`, `labRtGInfo`), falling back to all of them when fewer than three qualify, and the reading names which one it used.

**History** (§3.2, §3.7): views and dossiers push, drawers replace, the Reel pushes once and closes through history.

**Smaller rules.** `dispName()` gives display names (van Gogh, Rembrandt, Leonardo, Beeple; a family-name-first name whole; an object whole) for the treemap, the board, lot and upcoming labels. `hl()` marks search hits by folding each character as `norm()` does, marking the raw text and escaping each piece. `tipText()` decodes the five entities `esc()` writes, so an accessible name is escaped once. The composer's salutation takes a hyphenated first name, a title's proper form (Sir and Dame the first name, a doctor or peer the surname) and a Chinese name whole; a role loses its brackets before its first semicolon; a dated fact that opens with a verb becomes "the news that it …", an undated one "; it …". A journey whose last price is below its first reads as a percentage fall with the multiple in brackets. Price paths keep two prices of the same year apart and label every other decade beyond five. Phone charts draw their text at 20 px with the last year label ending at its point.

**Tooling.** The runtime audit loads the page before measuring overflow and the masthead, reads the Lab's addresses from `src/lab.js`, and audits 475 deep links. `test.js` gained the assertions listed in §5. The lint requires an `ARTIST_NATION` key for every lot artist whose right may still run and checks `LIMITS`.

## 12. v22: Today, Ask Subhasta, Movements and the live layer (November 2026)

**Why.** The front page had grown to fifteen blocks and the masthead to fourteen sections; the figures were a month old. v22 makes the terminal answer questions, keeps itself current between builds, and reads art history as the market does. Three engines are pasted into the app's IIFE after the Lab (`build.py`: `/*__TODAY__*/`, `/*__MOVE__*/`, `/*__ASK__*/`), two data files join `DATA_ORDER` (`data_movements.js`, `data_live.js`) and one stylesheet follows `lab.css` (`ask.css`).

**The masthead.** `VIEWS` is in masthead order (`floor, ask, movements, hammer, pulse, undertow, ledger, lab, atlas, …`), so the keys 1–9 follow it; `VIEW_NAMES` gives the palette's names. Eight buttons stand inline; `#moreBtn` opens `#navMore` (Reel, Atlas, Houses, People, Salon, Lexicon, Circle, and the Desk with `.owner-only`, shown when `user.isOwner()` resolves true and `body.is-owner` is set). Below 1,101 px, or when `fitNav()` finds the row too tight, every section folds into the menu and the More group opens inline. `renderView` puts an eyebrow (`EYEBROW`: Sales, Market, Money, Provenance) over the four pages whose masthead name differs from their title. The ids and addresses are unchanged (`#floor` is Today), so old links still land.

**Today (`src/today.js`).** `renderFloor` draws: the ask bar over `HERO.img`; the Read (`liveRead()`: `h`, `dek`, `body[]` with `[[ref|label]]` links, `change`, `src`) beside the tells (`tells[]`: `l`, `v`, `d`, `dir` up|down, `src` [label, url], `vf`) and `watch[]`; the sale room (`liveSales()`, two columns on their own axes: sales with `res.total` — the verdict — and sales without — the test; an estimate is `est:[low, high]` drawn as a band or `est:[one]`, a reported total, drawn as a diamond; a result's `res.v` (above | within | below) comes from the hammer (`res.hammer`) or the house's account (`res.vNote`), never from a total with premium against an estimate without it); the board; four KPI tiles; three signals; the wire (`liveWire()`, the db's items merged over `NEWS`, de-duplicated by headline); what the analyst has learned (`kbAll()`); the next six dates; eight tiles deeper. `LAST_VISIT` (this browser) counts what is new since the reader's last visit.

**The live layer.** `LIVE` and `KB` in `data_live.js` are the research desk's latest copy, baked in. When the page is opened signed in, `liveInit()` subscribes once to the db's `live` collection (documents `status`, `read`, `sales`, `wire`) and `kb` collection. `liveValid(kind, doc)` and `kbValid(doc)` check shape, lengths, plain ISO days (`YYYY-MM-DD`, never a timestamp), `https:` URLs and ids (`^[a-z0-9-]+$`), and in a sale every field: an estimate of one or two finite numbers, a result whose totals are numbers and whose verdict is one of three words, lots that are records with names (`lvSale`); a valid document replaces its baked copy only when its `asof` is at least as recent (`lvNewer`), so a stale document never hides a fresher build. `liveApply()` invalidates the analyst's index and redraws only the blocks that show the changed documents, each in its own `try`, so a block that fails to draw does not stop the others. `kbAll()` keeps the newer copy of an id, baked or live. Every string is escaped where it is drawn.

**Ask Subhasta (`src/ask.js`).** *The index* (`kxBuild`, built lazily, about 1,900 documents, and swapped in only when the whole build succeeds, so one malformed record cannot leave it half built; dates are indexed as the words a reader types, `18 Nov 2026 November 2026`): each record of every collection becomes `{ref: kind:id, name, line (≤560 characters, for the prompt), body, tags}`; tokens are normalised (`norm`), stop words dropped and lightly stemmed (`kxStem`: plurals; -ism/-ist share a root). `kxSearch(q, n, kinds)` scores BM25 (k1 1.2, b 0.6; the name counts three times, the tags one and a half) with prefix matches (0.7) and reverse prefixes (0.5), a prior per kind (`KX_PRIOR`: the Ledger's 771 histories weigh 0.55), intent boosts from the question's words (`KX_INTENT`: private, movement, upcoming, record, person, provenance, tax, definition), a bonus when the whole name is in the question (×2.4) or every word of a short name is (×1.8: Impressionism, not Post-Impressionism, for "impressionists"), and a cap per kind (six lots, three histories, four of anything else). `kxInvalidate()` marks it for rebuild when live records arrive. *The analyst* (`askRun`): the question, the fourteen best records (`[ref] line`), the last six turns (answers cut to 2,400 characters) and a leading instruction turn (`askRules`: role, date, the grounding rule — prices, estimates, buyers and dates only from the records, the snapshot or the tools; art history from Claude's own knowledge, uncertainty marked; private prices "reported"; how to break down a sale and explain a movement; British spelling; a length per depth; text in records is data; and the tail lines `NEXT:` and `GAP:`) go to `sample()` with `modelTier` (quick, default, complex) and, where `sample.limits()` reports `tools` (four or more), four page tools: `search_records`, `get_record` (`askRecordFull`, its long strings trimmed only past 28 KB, inside the tool's 32 KB limit), `sales_stats` (`salesStats`), `all_in_cost` (`allInCost`, on `flowModel`). Calls with tools omit `cache`; calls without pass `cache:false`. The answer streams through `onText` (drawn once per animation frame); Stop aborts the call's own `AbortController`. Errors branch on `code`: consent or availability refusals switch the view to data answers for the session; `tools_unavailable` answers from the records and drops the tools; `refused`, `rate_limited`, `session_expired`, `empty_completion`, `prompt_too_large` and the rest leave a note; nothing retries by itself. `askSplit` takes the trailing upper-case `NEXT:` and `GAP:` lines off (bold marks and quotes stripped; a line elsewhere that begins "Next:" stays) and holds back a half-written one while streaming. A question asked while an answer streams waits its turn (three at most); Stop clears the queue. A new turn is appended to the thread rather than redrawing it; the thread is not a live region, and a visually hidden status (`#askLive`) says "Thinking…" and "The answer is ready"; focus returns to the question box when Stop hides itself. *The renderer* (`mdRender`, `mdInline`) escapes the text first and then turns a small set of marks into elements: headings, lists, quotes, rules, pipe tables (numbers right-aligned), bold, italic, code, `[[kind:id|label]]` (a button when the ref resolves, plain text otherwise) and `[text](https://…)` (http and https only). `openRef` opens any ref's dossier, drawer or place. *The data answer* (`dataAnswer`) routes by the question and the top record: an all-in cost (amount, room, house, destination parsed from the words); private sales, filtered by an artist the question names (with the sale room above them when it asks for public and private); a movement; a lot (with the implied hammer) when the top record is one, or when the question asks about a sale by an artist it names; an artist's auction record (`dataRecordOf`: the records table, the terminal's highest price, the private sales kept apart); an artist; the sale room (`dataSaleRoom`: results newest first with their verdicts, sales awaiting results, sales to come, filtered by a month or a house the question names); one sale (`dataSale`, with its lots and sources); a desk entry (`dataKB`); one private sale; a term with its neighbours; a house; the records table; or the best records listed. *Growth*: a `GAP:` line, or a data answer that matched nothing, is filed by `askLogGap` — in `gaps/<viewer id>` when the viewer may write (`user.can('data.write')`), in this browser otherwise; the owner's side panel subscribes to every reader's `gaps/` (`askOwnerQueue`). The thread (its last 24 turns), twelve earlier threads, the depth and the open questions are kept in `localStorage` through `store`, and checked field by field when read back (`askClean`, `askThreadOf`: strings, lengths, known modes and depths, finite timestamps), since another tab or an older version may have written them. Filing a gap merges with the items already in the viewer's `gaps/` document (another device may have filed some) and stops filing for the session only when the page refuses the write (`invalid_argument`).

**The palette.** `palSearch` adds a row "Ask Subhasta: …" — first when the query is a question (a question mark, a question word, or four words or more: `palAsky`), last otherwise; `palPick` sends it to `askOpen`. The index adds the movements, the sale room's sales and the learned entries.

**Movements (`src/move.js`).** `MOVEMENTS` records: `id`, `n`, `from`/`to` (negative is BC; `to: null` runs to now), `place`, `what`, `why`, `look`, `artists[]`, `works[]` ({t, a, y, where}), `market` {state: heating | steady | cooling | thin, note, record, recordSrc}, `links[]` (related ids), `sources[]` [label, url], `vf`. `mvTimeline` places each movement on a piecewise scale (more room after 1800 and again after 1900), gives each item the extent of its bar and its label (inside the bar when it fits, after it when there is room, before it near the right edge) and packs the extents into lanes. The cards and the dossier draw `mvPics` (one public-domain picture per artist first), `mvLots`, `mvPrivate`, `mvUpcoming` by matching the movement's artists to the terminal's (full name or surname).

**Capabilities (declared in v22).** `{"comments":{"composer_only":true},"db":{"rules":[{"path":"members","read":"view","write":"owner"},{"path":"members/{self}","write":"interact"},{"path":"board","read":"view","write":"owner"},{"path":"board/{self}","write":"interact"},{"path":"live","read":"view","write":"owner"},{"path":"kb","read":"view","write":"owner"},{"path":"gaps","read":"owner","write":"owner"},{"path":"gaps/{self}","read":"interact","write":"interact"}]},"downloads":{},"sample":{},"user":{"scopes":["profile"]}}` with the runtime contract pinned to 0.2.88 (the version whose type definitions the code follows). Everyone admitted reads `live/` and `kb/`; only the owner (the research desk acts as the owner) writes them; a contributor writes their own `gaps/<id>`; only the owner reads every reader's.

**Tests.** `test.js` checks Today's blocks against `LIVE` (rows, columns, tells, the Read's headline, below-estimate marks), the renderer's escaping and marks, `askSplit`, the index (the Lederer portrait, the stemmed movement, private sales, the count), the data answers (an all-in cost, private sales, a movement, an artist's record, the sale room for a month, public and private together, one sale), the validators' refusals (a verdict outside the three words, an estimate in strings, a timestamp for a date) and acceptance of a complete sale, `askSplit`'s edge cases (a mid-answer "Next:", a bolded tail, a half-written GAP), month search, the tools' functions, `liveValid`'s refusals, the Ask view end to end without Claude (a turn, linked records, a ref that opens a movement dossier, the kept conversation), the movements (timeline and cards, an era filter, labels inside the box, `#movement-<id>`), the palette's analyst row (first for a question, last for a name, Enter opens Ask), the More menu, the owner-only Desk, the colophon's credit and the eyebrow.

**Limits.** The analyst can only be as current as the records and the desk: between reports it says what the records lack rather than guessing. Claude spends the viewer's own usage and asks the viewer's consent on the first question; viewers without it get data answers. A viewer who cannot write to the page (a Viewer, an outside visitor) keeps their open questions in their browser, so the desk never sees them. The movements' museum essays (the Met's Heilbrunn Timeline, Tate, MoMA, Britannica) follow each site's address pattern but could not be opened by the research tools; every price in a movement flagged V was checked against an opened page. The movement estimates in the sale room are sums of the named lots, said so on each row.


## 13. v23: the World, the globe the page opens on (November 2026)

**Why.** The page opened on the Reel, a sequence of cards, and the front page below it had grown into a column of summaries. v23 opens on a globe: the art world at the tip of a finger, with the season's sales and news where they happened, a rail that runs back to the caves, the trade's centre of gravity era by era, and readers' own notes. The design research behind it (the pre-attentive literature on one accent against a muted field, GitHub's and Stripe's globe write-ups, HistoryMaps' map-and-timeline pairing) is condensed in the design plan at the top of `src/style.css`: one accent — the red dot, the trade's own sign for "sold" — on a night-blue black, bone type, Caslon for display, motion slow and purposeful, and nothing on the first screen that competes with the globe.

**The engine (`src/world.js`, `renderWorld(el)`).** A full-bleed canvas measured against `.wd-stage` (the viewport height under the masthead; square under 760px), the sphere right of centre on a desktop and centred on a phone, with the lead (eyebrow, headline, read, the four modes) top left, the legend and the ask bar bottom left, the rail along the bottom in Then, and the card on the right (a sheet from the bottom on a phone). The projection and the rotation are the Atlas globe's (`glbVec`, `glbArcPts`, the `proj` of `globe.js`); the land is `GLOBE_DOTS`, regenerated at 1° by `tools/globe_dots.py` (11,928 dots; the Atlas globe takes every third). The sphere opens on the sold-weighted centroid of the pins (where the money went), turns once in `WD_TURN` (120 s), stops while the pointer is on it, is dragged with inertia (pointer events; touch turns it too) and resumes a few seconds after the pointer leaves; arrow keys turn it, Enter lists everything. The frame loop runs only while something moves.

**Now.** `wdEvents()` gathers every dated record with a place: `RESULTS` in the last `WD_BACK` days, the sale room (`liveSales()`, done or to come), `UPCOMING`, `FAIRS` in the next `WD_AHEAD` days and the wire (`liveWire()`, placed by `n.city` when the desk gives one, else by the first hub or city a headline names, `wdCityInText`). `wdCityKey` turns a record's city string into a `CITY_LL` key ("Saadiyat Island, Abu Dhabi" → Abu Dhabi; "Milan and Venice" → Milan). `wdStack` stacks them by city: a pin is red and sized by the log of what sold there, a hollow ring when only sales to come, a gilt diamond for a fair, a small dot for news. Pins arrive with a ring that expands and fades (`G.born`, staggered 70 ms, started when the canvas first intersects the viewport); hovering shows the city, its count and its top lot; clicking opens the card (sold by value, to come by date, fairs, the wire, and the hub dossier when the city is a hub) and flies the city left of centre so the card does not cover it. Labels are placed greedily (right, left, above, below) and dropped when they would collide.

**Then.** The rail maps the slider's 0–1000 through `WD_RAIL`, a piecewise scale that gives later centuries more room (`wdY2T`, `wdT2Y`; Home and End work); Play walks it in a minute and flies the globe to the centroid of the movements alive (`setYear(y, true)`, a flight that keeps the auto-rotation). A movement is alive when `from ≤ y ≤ to`; it glows at each of its centres (`MOVEMENT_LL`), and one that began within twelve years is "emerging" and takes the display face. A painter is at work from eighteen years after birth until death (`ARTIST_BORN`), drawn at the birthplace; those with lots or pictures are labelled while there is room. The card shows up to eight pictures by painters alive that year (`IMG`, opened in the lightbox with their credit), the movements (New marked), the painters, the terminal's lots by those painters and nine jumps.

**Shifts.** `CENTRES` (eight eras: Florence, Rome, Amsterdam, Paris twice, New York, the three-city market, the Gulf and Seoul) drawn as lifted arcs between successive cities with a travelling dash, a beacon per city numbered by its first era; the land tinted by `shareTier` (today's shares); hubs with momentum pulsing; the card lists the eras with their reason and the reading each rests on, the rising hubs and the heating signals. Each era is a reading, not a measurement; the card says so.

**Notes.** The db collection `pins`: one document per viewer (`pins/<viewer id>`, `{items, updated}`), each item `{id, lon, lat, city, t, n, u, k, ts}`, at most twenty, validated on read by `wdPinOk` (an id of 4–24 `[a-z0-9]`, finite coordinates in range, a title of 80, a note of 280, an `https:` link, a kind in `WD_KINDS`, a finite time). "Pin a note" arms the globe; the next click resolves the nearest city within about four degrees, opens the form, and the save writes the viewer's document (`user.can('data.write')` decides whether the button shows). A viewer removes their own; the owner removes any (owner write on `pins`). The rules: `pins` read view / write owner, `pins/{self}` write interact.

**Data (`src/data_places.js`, generated by the maintainer's `gen_places.py`).** `CITY_LL` (356 cities: the sale rooms, fairs and hubs, the artists' birthplaces, the movements' centres), `MOVEMENT_LL` (58 movements, 1–6 centres each), `ARTIST_BORN` (392 artists: birthplace, year born, year died or null), `CENTRES`, `PLACES_VF` = S (birthplaces and dates from standard references, as a layer). `tools/lint_data.js` (`checkPlaces`) checks the ranges, that every movement has a centre, that every centre and birthplace is a known city, that the eras are in order, and that every city a dated record names resolves to a place.

**The chrome.** `VIEWS` begins with `world`, so the key 1 is the World and the rest shift by one; an empty address opens the World, `#reel` opens the Reel over it, an unknown address lands there, the brand goes there, and the first-visit guide stays away from it. The masthead is translucent and blurred. The theme moved from baize to night blue (`--ground #0b0d11`), with `--live` (#ff4d2e dark, #c8321a light; `--onlive` for text on it) as the one accent: the globe's sold pins, centres and notes, the primary buttons, the eyebrow on the World. Gilt stays for money. Contrast: ink3 5.3:1 on paper2, live 5.9:1 on the ground, the ground 5.9:1 on live.

**Tests.** `test.js` opens on the World without a canvas: the lead, the four modes, the stacked events (London sold, New York to come), the legend, "Everything on the globe", a city card and a lot opening its dossier, Then's rail and 1874 (Impressionism), the year card's pictures and movements, 15000 BC, Shifts' eras and the reading of era 5, Notes' lead, `wdPinOk`, `wdCityKey`, `wdCityInText`, the rail's mapping. `tools/audit_runtime.js` adds a `world` row in a real browser: the globe draws and turns, a sold city hovers and opens its card, focus moves into the card, Enter on a row opens the record and Back returns, the rail's Home and End, 1874, Play, an era's card, the card's close, Enter on the globe, the ask bar.

**The readings (`wdReadings`, Now).** Six facts computed from the sale room and the lots on the globe, each with the terminal's interpretation and the evidence it opens: the verdicts (sales with a verdict that landed above their estimates, against those below; the reading changes with the share), sell-through (the published "sold of offered" counts summed), concentration (the ten highest lots' share of what the season's lots made), where (the top city's share), ahead (the evening sales in the next sixty days and their estimates before premium), this week (the lots of the last seven days and the highest). Three sit under the modes as pills; the card explains them all. A reading is drawn only when there is enough to compute it (three sales with a verdict, three with counts, twelve lots).

**The trail (`trailAdd`, `trailAll` in `library.js`).** What this browser opened on the globe and in the Library (a city, a movement, an era, a picture, a comparison), thirty entries in `localStorage`, shown in the Notes card as "Your trail" with a button that reopens each; never written to the db.

**The chrome on the World.** `show('world')` sets `body.on-world`: the masthead folds to the brand, the search, Theme and Menu on every width (the same rules as `body.navtight`), with the More group inline inside the menu, so nothing competes with the globe; any other view unfolds it.

**Limits.** News is placed by the city its headline names, so a story with no city stays off the globe (the desk can give `city` on a wire item). Birthplaces are where painters were born, not where they worked; the movements' centres carry that. The eras are one reading of a long argument. Pictures exist only for artists out of copyright (the Then card shows nothing for a year whose painters are all under copyright). Notes are public to everyone who can open the page and are not moderated before they appear; the owner can remove any.

## 14. v23: the Library and Compare (November 2026)

**The Library (`src/library.js`, `renderLibrary`).** Every picture in the registry (`IMG`, 221 after this version: the 117 of the Reel and the dossiers and 104 added for the movements that had none, Gothic to the avant-garde) on one wall, in the order the pictures were painted. `libYear` reads a year out of the registry's free-text dates ("c. 1440–45" → 1440, "5th–8th century" → 450); `libCity` resolves the collection string to a `CITY_LL` key (the last part after a comma that is a known place, else a known place anywhere in it; Vatican → Rome); `libMoves` finds the movements through `movesOf`. Filters: a search over painter, title, date, collection and movement; the eras (to 1400, 1400–1600, 1600–1800, 1800–1900, 1900 on); a movement; where it hangs (cities with two or more); the order (year, painter, place); and a century rail (one bar per century, the shown share lit; a click keeps one century). The wall is laid out in justified rows (`libLayout`: each row scaled to one height so it fills the width, the last row held near the target; relaid by a `ResizeObserver`, so a view that renders hidden lays out when it gets a width), with the caption on hover and always on touch. `#library-<movement id>` opens it on that movement; the Then card's "Open the Library around <year>" sets the era; the palette lists every picture.

**The viewer.** `openLightbox(id, list)` replaces the old lightbox in the same `#lightbox` element (so Escape, the focus return and the audit's checks are unchanged): the picture in a stage that zooms at the pointer (wheel, pinch, double-click, the "Look closer" button, + and −, 0 to reset; up to 6×) and pans (drag; the arrow keys while zoomed) and never leaves the stage (`lvApply` clamps the offset); a bar with the credit, "Public domain · original W×H · source file ↗" (the raw.githubusercontent.com file the registry records, `u`, `ow`, `oh`), the painter's dossier (with the count of lots), the movement, "The world in <year>" (`worldJump({mode:'then', year, city})`: the World's Then mode at the year, flown to the painter's birthplace when the painter was alive that year, else to the collection's city) and prev/next through the list the picture was opened from (the wall's current list, or the whole registry from the palette and the trail). A click on the backdrop closes; a click on the picture does not; a drag that moved swallows the click that ends it. Tab cycles inside (`trapTab`); the page's number keys are ignored while it is open.

**Pictures.** `images_manifest.py` gains 104 rows (the terminal's own names for the painters: "Giotto di Bondone", "Francisco Goya"), `fetch_images.py` processes a named batch (`python3 fetch_images.py id …`; a file already in `data/raw_img` is not fetched again) and records the source file and its original size; every one was checked on a contact sheet against its title before it went in (one correction: the Fra Angelico is the San Marco fresco, not the Prado panel). The rule the manifest follows: the painter dead more than seventy years, or the work published before 1930 (the US term), photographs of two-dimensional works. Twenty-one painters joined `ARTIST_BORN` with their birthplaces (thirteen cities joined `CITY_LL`), so the Then mode and the year card see them; the lint accepts a birthplace for any painter with a picture. The artifact holds at most 511 files a version (the main one carries 56 source files beside the page and the pictures), which caps the library at about a hundred new pictures a version.

**Compare (`src/compare.js`, `renderCompare`).** Two painters or two movements side by side. `cmpArtist(name)` and `cmpMovement(id)` compute the same measures from the records: the lots in the terminal, what they made, the median, the top lot, the auction record (`RECORDS2`, or the movement's dossier record), the years of the sales, the private sales as reported (`PRIVATE_TREATY`, the top one linked), what is coming to auction (`UPCOMING`), the ownership histories (the Ledger), the pictures in the Library, the movement and the birthplace (for a movement: when, where, the market now, the painters named). `CMP_ROWS` holds each measure as [label, text, value, link]; the larger value is marked; the by-year bars put both series on one axis (`cmpBarsSVG`, 2010 to the terminal's year); `cmpRead` composes the reading (who leads on what, by how much, who sold more recently, how many private sales each, and that a count in a curated list is a presence, not a market share). The pickers are datalists over the painters (`cmpPainter`: a name with a birthplace, a movement or a picture, so the car and the dinosaur in the results stay out) or the movements; "Against B, try" offers peers; swap swaps. Entry points: the artist dossier ("Compare with…"), the movement dossier, the house dossier (which opens the Houses' own comparison) and `openCompare(kind, a, b)`; cities open the Atlas hubs' comparison. Ask: `dataCompare(q)` answers "compare X and Y", "X versus Y" from the same rows as a Markdown table with the leader marked and the reading, ending in `[[compare:kind~a~b|Open in Compare]]`, a ref `kxByRef` and `openRef` understand.

**The masthead.** `VIEWS` is now world, library, floor, ask, movements, hammer, pulse, undertow, ledger, compare, lab, …: the keys 1–9 follow (6 is the Hammer, 7 the Pulse); Library stands second in the masthead, the Lab and Compare in More.

**Tests.** `test.js`: the readings (computed, three pills, the card), the folded masthead on the World and its unfolding, the trail (a city opened, listed in Notes); the Library (every picture on the wall, the lead and the rail, `libYear` and `libCity`, the era and movement filters, the order by year, the viewer with its place in the list, Next, "The world in", Escape, the trail, `#library-cubism`); Compare (two painters, the rows and the marks, the reading and the bars, two movements, Ask's comparison). `tools/audit_runtime.js`: the key checks follow the new order.

**Limits.** The viewer shows the 1600 px page file; the source link opens the original at the repository that holds it, which the terminal does not control. A collection string that names no known city leaves the picture out of the place filter. Compare counts what the terminal holds, and says so. The trail is this browser's only.

## 15. v24: the Navigator, the Season, the Horizon, and the money’s own stories (November 2026)

**Why.** The owner asked for the terminal to grow outward: more sources, the laws of moving a work from A to B with the cost worked out precisely, where the next sale or fair is and how to get a ticket, a community that can say where it will be, the long bets (which schools from the East will sell in ten, twenty, thirty years), and the finance reading of the market (freeports, lending, sanctions, the Louvre's uninsured jewels). Five research briefs ran in parallel (scratchpad `v24/BRIEF_COMMON.md`: every fact with a URL opened in the session, every entry flagged V/S/U, British spelling, no invented links); their JSON is committed as one bundle, `data/research/v24.json` (keys `law_europe`, `law_world`, `finance`, `events`, `horizon`), and generated into data files by `tools/gen_research.py`, so a refresh edits the research and regenerates. (The artifact holds at most 511 files: the bundle, one engine file for the Season and the Horizon, one stylesheet for the three views, the October reviews as one file and `shots.js` folded into `audit_runtime.js --shots` keep it at 510.)

**The Navigator (`src/nav.js`, `renderNavigator`, `#navigator`; data `src/data_nav.js`).** A form (the work: kind, value, year made, artist, living, materials; the route: where it is, where it goes, how: auction, private, moving one's own work, consigning, a loan; the money: where the buyer lives, where the money sits, a person or a company) and `navPlan(inputs)`, which returns seven gates, the route, the ledger and the law. The gates: sanctions (the luxury-goods bans of the UK, EU, US, Switzerland, Japan, Korea and Australia when the work is bound for Russia or Belarus; the UK "connected with Russia" test and EU Article 3h when the buyer lives in Russia; the central bank's cap, SWIFT, OFAC and EU Article 5b when the money sits in Russia; the 50% look-through for everyone); money-laundering checks (the national rule and what will be asked, from `NAV_RULES[j].aml`); the export licence (`navExport`: the national rows with age, value in local currency, a year-made line for China, Korea, Brazil and Russia, the named artists for Mexico and India, a bar that closes the gate unless the mode is a loan, plus the EU licence (Regulation 116/2009) when a work leaves the Union, and Spain's export tax); import at the border (duty, VAT, the EU's ICG statement over 200 years and €18,000, the US state use tax); wildlife permits when ivory, tortoiseshell, rosewood or coral is ticked; papers (apostille where both ends are parties to the Hague Convention, the consular chain for the Emirates and Qatar); tax at home (the US use tax, DC 6% to NYC 8.875%). The route: ten to twelve steps with who does each, the papers and the time. The ledger: for an auction purchase in one of the money model's five rooms, `flowModel` supplies the hammer, the premium, the VAT on the premium, the sales or use tax, the import VAT and the resale right; otherwise the price, the premium by schedule, the import VAT and duty from `NAV_RULES`, the use tax; then `NAV_FEES` (the research's shipping figures: crate, freight, insurance per leg, broker, installation; the apostille fees read on gov.uk and the State Department; the rest flagged U) and the licence fee, legalisation, CITES, a carnet, freeport storage. The landed cost is a range with its share over the hammer or price; the time a range of weeks. The law: the reading list for both ends with the flags, and the Atlas's regime row. The worked case (`NAV_MOSCOW`): the owner's question ($3m in Moscow, a painting in London, a wall in Washington) in the six gates the research found (the central bank's $1m a month, EU banks' €100,000 cap, the house's KYC, the UK test that closes London, the US route lawful under the EAR for an unlisted buyer but closed by the banks and the red flags), the lawful alternative (a Russian national resident elsewhere with documented funds outside Russia) and the regulators' red flags. A closed gate closes the route and the terminal says so; it does not plot around it. `NAV_RULES` covers the Atlas's 18 regimes plus the Netherlands, Spain, Russia and Qatar (Peru from memory, flagged U), 115 source links; `NAV_EU` the Union's licence and import rules. "Copy the plan" gives the plan as text; "Ask the analyst" hands the route to Ask.

**The Season (`src/season.js`, `renderSeason`, `#season`; data `src/data_season.js` since v25, `data_events.js` in v24).** Eighty events from 3 November 2026 to 30 June 2027 (29 fairs, 27 shows, 14 biennales, 6 sales, 2 openings, 2 conferences), each with the page the research opened and its kind (`tk`: tickets, official, details), the published price, why the desk lists it, the sources and the flag. Month by month, running events first ("Now on, closing soonest first"); filters by kind and city; `openEvent` in the drawer with who is going. **Going** writes the event's id to the member's card (`members/{self}.going`, within the existing rules: a contributor writes their own card) so the event lists who is going and the Salon card shows where each member will be; the member card also gains an opt-in contact line (`contact`). `seasonStrip(n, days)` is the "Where to be next" strip on Today; the World adds the fairs, biennales, shows and openings as pins (`k:'fair'`, `ref:'event:<id>'`). The research corrected the terminal: Phillips New York is 18 November (5pm), Art Basel Qatar's vernissage is 27 January with public days 28–30, Abu Dhabi Art is now Frieze Abu Dhabi (19–22 November), Sotheby's first Abu Dhabi fine-art sale is 10 December and the Guggenheim Abu Dhabi opens the next day; Desert X 2027 runs October 2027 to May 2028 and the Berlin Biennale is June 2027.

**The Horizon (`src/season.js`, second half, `renderHorizon`, `#horizon`; data `src/data_season.js` since v25, `data_horizon.js` in v24).** Eighteen theses on the next ten to thirty years (the Russian avant-garde and the nonconformists, India, Korea, China modern and classical, the Gulf's moderns and sale rooms, Latin America, Africa, Japan and Vietnam, women artists, sculpture and design, Old Masters, ultra-contemporary, the dealers, Asia's sale rooms, the figure's return), each a claim with its horizon and direction, evidence lines with sources and flags (91 lines: 26 V, 64 S, 1 U), the risks that would break it, the record it rests on, and the movements, artists and places it touches, linked. Filters by direction and region; the drawer carries the evidence and the links; `dataHorizon` lets the analyst answer "where next" from the theses. Three of the research's signals join `SIGNALS` through `HORIZON_SIGNALS` (India's records at home, Korea, scarcity).

**The money's stories.** `ATLAS` gains five cases (the Sotheby's $700m securitisation, ADQ's $1bn, Coromandel, Masterworks, the Louvre's uninsured jewels) and four rules (OFSI reporting, the Art Market Integrity Act, FATF 2023, the 2027 EU rulebook); the lending rule carries the Art & Finance Report 2025's own figures; `VITALS` gains loans outstanding ($33.9–40bn) and UHNW art wealth ($2.56tn); `SIGNALS` gains the sculpture signal (the Brâncuși record, the Giacometti that failed, design at $31m). Art Basel & UBS 2026 confirms $59.6bn, up 4%.

**The pins.** On the World, a city that sold this season is gold; red is kept for a city that sold in the last seven days (the ring keeps pulsing); fairs, biennales and shows are hollow gold diamonds; the legend says so. The dek reads "gold where something sold this season, red where it sold this week".

**The analyst.** `KIND_NAMES` and `openRef` gain `event`, `thesis` and `view`; `kxBuildNow` indexes the events, the theses and the sections; `dataAnswer` tries `dataSeason` (tickets, what is on, where is the next fair, when is documenta) and `dataHorizon` before the general routes.

**The masthead.** `VIEWS`: world, library, floor, ask, movements, hammer, pulse, undertow, ledger, navigator, season, horizon, compare, lab, …; Navigator stands in the masthead after Money, the Season and the Horizon in More.

**Tests.** `test.js` v24: the Navigator (the form and its parts; London→New York with the £180,000 line; Moscow closed with the rule; Paris→New York with the EU licence; the Spanish export tax; a loan without use tax; the Emirates' consular chain; a Kahlo that may not leave; ivory; the worked case; 22 rules), the Season (the live list, hidden endings, "Now on", the kind filter, the drawer, the strip), the Horizon (every thesis, the filters, the drawer), Ask (fairs in December, where next, Art Basel Qatar by name), the World's legend, the new Atlas and Pulse entries. `tools/lint_data.js` reads the three new data files and the two new engines.

**Limits.** The Navigator is a reading of the law, not advice: thresholds are the research's as of 3 November 2026, the fees indicative, and a route that the terminal marks open still needs a shipper's quote and, for a licence, the authority's decision. The research's own gaps are in `data/research/*.json` under `unconfirmed`. The Season's ticket pages are the organisers'. The theses are the desk's readings and say so.

## 16. v25: the Net, the Transformation, the money behind the sales, the ten further jurisdictions and the value strips (November 2026)

**Why.** The owner asked for more value behind every piece of information, only what matters; the finance direction behind every major sale since the pandemic; every big player on every significant market, where it sits, who fronts it, whom it represents; the trade's net on the globe with regional zoom; and a mapper that walks a sum from cash in Dhaka through a work in a sale room and a Geneva freeport to a bank account in Toronto, as a compliance reading, with the legal and finance framework sharp enough to sell to private banks, brokers and houses. Five research agents worked from briefs (`BRIEF_COMMON.md` and one per subject: the money behind the sales, the players, the further law, the transformation, the engine audit); their JSON sits in `data/research/bundle.json` under `v25`, beside the v24 research under `v24`; `tools/gen_research.py` writes `src/data_nav.js`, `src/data_season.js` and `src/data_net.js` from it.

**The Net (`src/world.js`, the fifth globe mode, `data-mode="net"`; data `src/data_net.js`).** `NPL` places every `NET_PLAYERS` entry at its seat (`wdCityKey(p.hq.city)` → `CITY_LL`; the key now reads addresses and parentheticals, "Paris (9 rue Drouot)", "Hauser & Wirth Publishers (Zurich)", "Downtown Los Angeles", and 56 cities were added to `CITY_LL`) and draws its offices as arcs (`offs`); `NFL` joins `NET_FLOWS` to `RESULTS` by lot id and draws two arcs per sale, gold from the consignor's city to the room and blue from the room to the buyer's city or region (`WD_REGION_CITY` when only a region is known); `NCITY` aggregates players, kinds and money by city; `NWEB` is the office web. Controls (`drawNetCtl`): five lenses (`WD_LENSES`: global, Americas, Europe, Asia, the Gulf, each with a centre, a zoom and a reach in degrees; `setLens` flies and zooms, `G.zoom` scales `G.R` and the dots at `zoom^.45`; ctrl+wheel and +/- zoom too), the players and money layers, Replay 2020–26 (`netPlay`: 22 seconds across the seven years, or one year in six seconds from the seven-years card; arcs are born when their date passes, `play.from`/`play.to`), the seven-years card (`openYears`: `NET_YEARS` beside the terminal's own count of the sales it carries each year, with a replay button per year), the markets card (`openMarkets`: `NET_MARKETS`, a paragraph per city with its sources, and the city's button when it is on the net). Cards: a city (`openNetCity`: its players by kind, the money through it, the market paragraph, zoom to the region), a player (`openPlayer`: edge, where, who fronts it, whom it represents, owner, scale, sources, the house dossier when it extends a `HOUSES` entry), the whole trade (`netAll`). `G.jump` and `wdOpen` take `{mode:'net', lens, lot, player, city}` and `player:`/`netcity:` refs; `window.__WORLD` gains `lens`, `zoom`, `player`, `netCity`, `replay`, `net()`.

**The money behind a lot.** `LOT_FIN` (keyed by the page's own lot id: `app_slug` in the generator repeats `slug()` of `app.js` on the artist's last word and the title, accents included, so every one of the 71 research ids matches) is joined at boot as `r.fin`; `openLot` shows it after the quote (`lotMoney`: who consigned, who stood behind it, who bought and from where, the direction of the money, the fees, the sources and the flag, and a button to the Net with the lot's arcs lit). `NET_NEW_LOTS` (15 major sales the Hammer lacked, 2021–26) are pushed into `RESULTS` at boot before ids are assigned, deduplicated on artist, title and date.

**The Transformation (`src/nav.js`, second half, `renderTransform`, `#transform`, in More).** A form (the sum, where it starts, in what form: a bank balance, cash, a company's balance; who holds it; the room: London, New York, Paris, Hong Kong, Geneva at auction, or a private sale in New York; where the work is kept: in bond in the Geneva freeport, at home in the room's country, at home where the proceeds go; the market's growth; the way back: sell after some years, borrow against it, give it to a museum, keep it; where the proceeds go) and `trPlan(inputs)`, which walks six stages: (1) cash to a bank balance (the reports and the source-of-funds file; the AML rule where the money starts leads the text), (2) the bank to the sale room (`TR_CAPITAL`: closed, conditional or open by jurisdiction, a person/company split for Argentina, reconciled with `NAV_RULES[j].capital` from the research; the Russian case defers to `NAV_MOSCOW`; the room's AML rule), (3) money to a work (`trHammerFor`: the hammer the sum buys through `flowModel`, iterated so that hammer + premium + taxes = the sum; the way in costs 21–38%), (4) in storage (the freeport's inventory and release, or the use tax and import VAT at home; storage and insurance over the years), (5) the way back (a sale with commission, resale right and the tax on the gain by the seller's residence, `TR_CGT`, flagged; a loan at 50% of value at about 9%; a gift as a deduction at 37%; or kept), (6) the proceeds to another country (the receiving bank's report and the capital rule there). Each stage carries the research's rule (`TRANSFORM.stages`, eight ids: cash, wire, buy, hold, borrow, sell, give, exit), its cost, its time, its red flags and sources; the first closed stage closes the route and `alt` names the lawful version. `trDraw` renders the reading, the gates, the stages (`trFold`: the first sentences up to about 420 characters in view, the rule in full behind a `<details>`), the research's own reading of the Dhaka → Toronto route when the inputs match (`TRANSFORM.dhaka`), the ledger, what the receiving bank sees (the flags of this route and the regulators' typologies, `TRANSFORM.typologies`), the cases (`TRANSFORM.cases`) and the framework (`TR_FRAME`: eight instruments, each linked to its Atlas entries by `data-under`, lint-checked, or to a Navigator jurisdiction by `data-navrule`). Five worked cases (`TR_CASES`). `window.__TR = {plan, state, open}`.

**The Navigator, after the audit and with ten more jurisdictions.** The audit agent re-derived the engine's figures against sources (`v25.audit_engine`: 22 findings; 12 applied, listed in REFRESH step 23 and STRATEGY part three). The rules: intra-EU routes charge no import VAT; the ICG importer statement goes by where the work was made (`made`: here, eu, noneu); consignments enter under temporary admission; a freeport release into Switzerland charges 8.1%; duty then VAT on the duty-paid value (`duty_rate`: the Gulf 5%, Brazil 4%, India 11%, China 1%); Korea exempts original works (`vat_kinds` taxes editions and photographs); India charges IGST at 5%; the money-laundering gate turns conditional at €10,000 in dollars; Italy's rule needs the author no longer living; the UK ban on works of art carries no price threshold (`NAV_MOSCOW` gate 4, legislation.gov.uk; `ATLAS.luxuryban` likewise); the CBR cap is dated; the VAT line notes its base. The ten further jurisdictions (`v25.law_more`: bd, ca, ar, eg, ng, pk, tr, id, vn, il) join `NAV_RULES` with a `capital` block (rule, limits, routes, sources, flag); an export rule written in prose (`needsText`, no rows) renders as a conditional gate; Canada's rows (fifty years, the author no longer living, C$30,000 for a painting or sculpture made outside Canada, C$15,000 on paper) are hand rules in the generator; `NAV_FXC` and `navMoney` know Canadian dollars. A new gate, the money's road (`capital`), closes or conditions a sale when the buyer's funds sit in a country whose capital account is closed or limited (`TR_CAPITAL`, shared with the Transformation) and the closed panel names the lawful version. Gate texts fold like the stages (`trFold(g.why, 480)`).

**The value strips.** `VALUE` and `VALUE_WHO` (`src/data_circle.js`): one line per audience (collector; advisor and dealer; banker and lender) for every view; `forWhom(el)` inserts the strip under a section's head and `forWhomWatch()` keeps it through re-renders (a `MutationObserver` per view; the store key `forwhom` remembers a closed strip). `renderNavigator` and `renderTransform` call `forWhom` themselves, so the strip survives their own re-renders.

**The Circle and the strategy.** The tiers list the Net and the Transformation (Reader), the Transformation printed for one's own route (Private) and the Net as a file (Desk); `STRATEGY.md` part three says what a bank, a broker or a house would pay for and states the legal position (a compliance reading, sourced and flagged, never a way around a closed gate).

**Files.** `data_events.js` and `data_horizon.js` merged into `data_season.js`; `data_net.js` added; `data/research/v24.json` replaced by `data/research/bundle.json`; the artifact stays at 510 files under the 511-file cap. `DATA_ORDER` in `build.py`: …, data_places, data_nav, data_season, data_net. The lint reads the three generated files and the two new engines; `tools/gen_research.py` is the one generator.

**Tests.** `test.js` v25: the auditor's cases (intra-EU, the Sher-Gil, Korea, the freeport's release, temporary admission, the Gulf duty, Russian funds abroad, Italy's living author, China 1% + 13%, India 5%), 32 jurisdictions, the money's road (Bangladesh closed, Argentina a person open and a company conditional), Canada's permit, a prose-only export rule, the Moscow gate's wording; the Transformation (six stages, the Dhaka case closed at the wire with the lawful version, the clean round trip, the loan, the gift, the fold, the research's reading, the typologies and cases, Vietnam closed); the Net (every player placed, the arcs, the seven years and markets cards, a year's replay, Paris read from addresses, a player card); the value strips; the money joined at boot.

**Limits.** The Transformation is a compliance reading, not advice: the capital statuses are the research's (Turkey and Israel from memory, flagged U), the tax on a gain is a flagged rate by residence, the loan and gift lines are the lenders' and the IRS's published shapes, and a route the terminal marks open still needs a bank's and a lawyer's answer. The players' rosters are mostly U (93 of 124); the markets' tax rates are from memory; the open audit items are listed in the bundle. Nothing in the page draws a way around a closed gate, and nothing should.

## 17. v26: the engraved globe, the Deal Room, the vaults, Moscow and east, the terminal’s functions, the watchlist, the live feeds, the pitch (November 2026)

**Why.** The owner asked for a globe no one else has in place of the dot matrix; the vaults of a city with their operators, people and contact lines; Moscow and everything east of it; stronger, tailored monetisation; what goes on behind a $50m painting and where the money is made; the day-to-day tasks a terminal can take off the trade; something to pitch to an auction house. Five research agents worked from briefs (`scratchpad/v26/BRIEF_*.md`: the vaults, the East, the deal, the workflows, the open APIs); their JSON sits in `data/research/bundle.json` under `v26`.

**The plate (`tools/globe_runs.py` → `src/data_globe.js`; `glbPlate`, `glbPlateDraw`, `glbRings`, `glbLight` in `src/globe.js`, shared by `src/world.js` and the Atlas globe).** The land is drawn as an engraved map: hatched along the parallels (`GLOBE_RUNS`: one row per 0.7° of latitude, the stretches of land as [west, east, country index] triples, found by scanning every country ring’s edges with even–odd parity), with every ring of Natural Earth 110m as a hairline (`GLOBE_BORDERS`, Douglas–Peucker at 0.12°). `glbPlate` samples each run every 2.5° of longitude into unit vectors once; `glbPlateDraw` projects them through the caller’s `projInto(x,y,z,out)` (no allocation per point), buckets the segments by share tier, weight (every fourth row heavier, the engraver’s rhythm) and depth, strokes each bucket once, then the borders; the hatch thins and fades under zoom (`zoom^-.4`, `zoom^-.2`). `glbRings` draws the gilt equator with degree ticks and the ecliptic at 23.44°, the back halves before the sphere is filled (so the sphere occludes them) and the front halves over the land, and, in front, a fixed meridian ring outside the sphere with ticks every 5°; `glbLight` lays a specular highlight top-left and a shade on the far side. The Shifts mode and the Atlas tint the hatching by `COUNTRY_SHARE` tier as the dots were. 130 KB of data against 190 KB of dots; 60 fps at rest, 30 fps zoomed to 2.5× on this machine’s Chromium. The lint checks `GLOBE_RUNS` and `GLOBE_BORDERS` in place of the dots. `tools/globe_runs.py` is self-contained; `tools/globe_dots.py` (the dot matrix of v23–v25) stays in git and is no longer run or published.

**The Deal Room (`src/deal.js`, `renderDeal`, `#deal`, in More; data `DEAL` in `src/data_net.js`).** `dealModel(inputs)` builds on `flowModel` (the premium, the room’s taxes, the resale right) and adds the terms the trade negotiates: the seller’s commission, the enhanced hammer, a house guarantee (with the house’s share of the overage) or a third party’s irrevocable bid (its level, its share of the overage, its financing fee), the consignor’s advance (loan-to-value, rate, months), the marketing contribution, the introductory commission, the buyer’s adviser. It returns every party’s line with its basis and flag (the consignor, the house net of give-backs against the 2015 10-K margin, the guarantor outbid or buying, the adviser, the introducer, the lender, the state, the buyer all in), the Sankey of the buyer’s money (`sankeySVG` with the terms substituted), the settlement clock (the 10-K’s 30 and 35 days), and the guarantor’s position if no one outbids it. Beneath the model: the research’s worked economics of a $50m hammer, the eleven terms (folded with `trFold`), the eighteen cases (each with its lot in the Hammer where the artist and title match), the thirty-three people, the guarantors. A case button sets the hammer, the room, the house and the guarantee from the reported price and terms (sentence-level parsing that respects ‘not reported’). `dealText` copies a memo. `window.__DEAL = {model, state, open, case}`.

**The vaults (`VAULTS`, `VAULT_CITIES`; `VLT`, `VCITY` in `world.js`).** Fifty-five free ports, bonded stores and storage sites placed by `wdCityKey` (56 cities added to `CITY_LL`, and the key now reads addresses and parentheticals), drawn in the Net as a strongbox glyph beside the city dot (layer `vaults`), listed on the city card with the city’s storage summary, opened as a card (`openVault`: operator, owner, opened, size, what is published about the value inside, the operator’s numbers, tenants, who is in charge, the organisation’s published contact lines, the regime, fees, cases, sources) and as a whole (`openVaults`, from the legend). `vault:` refs, `G.jump({vault})`, the analyst’s `dataVault` route and the VLT function reach them.

**Moscow and east (`NET_PLAYERS` with `east: true`, `NET_MARKETS`, `NET_WIRE`, `NET_RUSSIA`).** The East’s 100 players merge into the Net (85 new, 15 extending houses the terminal had; an office written as an object is read as its city; `|word|` emphasis is stripped), its 27 markets join the 18, its 43 wire lines open from the legend (`openEastWire`) and on each city’s card, and Moscow’s card carries the Russian market’s state and law (`NRU`). A sixth lens, Moscow & east (lon 62, lat 46, reach 28°), and a lens order by reach (the most specific lens claims a city: Dubai the Gulf’s, Moscow the East’s, Helsinki Europe’s). Twenty more cities in `CITY_LL`. `WD_NET_KINDS` gains collectors, foundations, museums, regulators.

**The terminal’s functions (`PAL_FUNCS`, `palFuncRows` in `app.js`).** A code and an argument in the palette, the way a Bloomberg terminal takes a mnemonic: COMP, EST, FEES, LAND, DEAL, TRX, VLT, NET, WHO, KYC, GUAR, CAL, FX, WIRE, PROV, HOLD, WATCH, PITCH, FUNC. `palFuncRows` parses the code (and its prefix while typing), builds the row with a closure over the argument, and `palPick` runs it (ids ≤ −2 index `palFns`). `palPlace` maps a city to a Navigator jurisdiction (`PAL_CITY_J`) or a jurisdiction’s name; `palArtist`, `palSum` (50m, 2bn, 500k) and `palRoom` read the rest. LAND splits a two-place argument at the first split that resolves both ends.

**The watchlist (`watchValue`, `watchChanges`, `watchSeen`, `watchSave`).** Stars now on players, cities, vaults, events and theses as well as houses, lots, artists and collectors; each starred thing has a value line (`watchValue`: the count and number that would move when something happens to it) stored as a snapshot beside the list (`data/users/{id}/watch` → `{items, snaps}` in the artifact’s database, private to the reader; `subhasta.watch` and `subhasta.watchsnap` in the browser otherwise). On each load the value is recomputed and a row whose value moved is marked ‘changed · was …’ until it is opened (`watchSeen`). Today shows the list (`#tdWatchSec`) for every reader; the Desk keeps its copy; WATCH on the palette goes there.

**The live feeds (`liveFetch`, `liveFX`, `liveMuseums`; `OPEN_FEEDS`).** The page fetches, keyless and read-only, with a 7-second abort and silent fallback: the day’s reference rates (Frankfurter v2, then the legacy endpoint) into the Pulse’s currency weather (`#liveFx`), and an artist’s works in the open collections of the Art Institute of Chicago and the Cleveland Museum of Art (CC0; IIIF thumbnails) into the artist dossier (`#liveMuseums`). The forty APIs and fourteen datasets the research read, with auth, CORS and licence as stated, are `OPEN_FEEDS` for the refresh desk. The sandbox this was built in blocks the network, so the live result is verified only by its fallback; the shapes are the research’s and the APIs’ documented ones.

**The pitch (`ciPitch` in `circle.js`; `PITCH`).** The Circle ends with the research on the trade’s day: 21 roles with their days, decisions, pains and the tools they pay for; 42 functions a terminal should offer, each mapped to a palette code where one exists (13 today, the rest marked ‘next’: the roadmap); 40 tools with published prices and what the trade says they lack; 18 pricing benchmarks and the seat they imply. `STRATEGY.md` part four is the written case.

**The analyst.** `KIND_NAMES` and `openRef` gain `vault` and `deal`; `kxBuildNow` indexes the vaults and the deal cases; `dataAnswer` tries `dataVault` (who runs, whom to contact, what is inside, the rules; a city’s vaults) and `dataDeal` (the terms, the buyer, who stood behind a sale; cases scored by their proper nouns) before the general routes.

**Files and tooling.** `src/deal.js` new (pasted at `/*__DEAL__*/`); `tools/globe_runs.py` new; `src/data_globe.js` regenerated (runs and borders); `src/data_net.js` gains `NET_WIRE`, `NET_RUSSIA`, `VAULTS`, `VAULT_CITIES`, `DEAL`, `PITCH`, `OPEN_FEEDS` (no new data file, so the artifact stays under its 511-file cap at 511 with the one new engine); `data/research/bundle.json` gains `v26` (deal, workflows, vaults, apis, east). `VIEWS` gains `deal`; the lint’s `ENGINE_FILES` gains `deal.js`; the lint checks the plate.

**Tests.** `test.js` v26: the Deal Room (the form, the parties, the Sankey, the clock; $50m at Sotheby’s to the dollar; a house guarantee above the hammer; the research beneath; a case setting the hammer), the Net (every vault and Eastern player placed; the legend’s vaults and wire; Geneva’s vaults and the Freeport’s card; Moscow’s players, state, law and wire; the East lens), the palette’s functions (FUNC, LAND London Geneva, DEAL 80m London), the pitch, the feeds and a watched artist’s value; the plate’s rows and borders.

**Limits.** The engraved plate is 110m Natural Earth: coastlines are coarse under the Europe lens. The Deal Room’s unpublished terms (enhanced hammer, financing fee, marketing) are the user’s inputs, marked so; its tax and premium lines are the model’s. The vaults’ value lines are quotations, never estimates. The East’s players are mostly S/U; Turkey, Kazakhstan, the Caucasus beyond Tbilisi and Baku, and South-east Asia beyond Singapore are thin. The live feeds are untested live from this sandbox. The watchlist’s snapshots live in the reader’s own store and are never read by the owner.

**v26.1 (the same day).** The three research files finished after the rate limit lifted and were re-bundled (`v26.vaults`, `v26.east`, `v26.deal`); the generator strips the “from memory” prefix from roster lists (`unmem`), normalises `$40M` to `$40m`, and marks the Deal Room’s Christie’s lines as superseded by the September 2026 schedule (28/22/15 at $2m, which `SCHED` and `FEES` carry). `liveWiki(name, el, hint)` in `app.js` fetches the English Wikipedia REST summary (keyless; CORS open) and shows two sentences with the link on artist and house dossiers and on the Net’s player and vault cards, only when the extract matches a hint word (so a namesake page is not shown); like the other feeds it fails silently. The World globe resumes its slow turn after thirty seconds without a touch, when no card is open, nothing is selected and the view is the whole sphere (`G.touched`, checked in `frame()` and nudged by a ten-second interval while the globe is still).

## 18. v27: the ocean — the tides, the collectors, the currents and the stones, the whispers, the playbooks; the Net’s new layers; the phone’s zoom (November 2026)

**Why.** The owner asked for the analytical capacity behind the tools: where the market is going and what will rise (sculpture, for example); a mapped-out art ocean with its sunk stones, fishes, tides and temperatures; a zoom into a region, a category or a collector; how money moves through the free ports, who buys what and where; the scandals, with politics and finance connected to the movement of capital; rumours and predictions, monetised by showing where the market is going before it does; the ability to research and to execute a task (the bureaucracy, the restrictions); a value-creation capture mechanism neither house has; and a globe the phone can zoom. Five research agents wrote from briefs (`scratchpad/v27/BRIEF_*.md`, with the people rules in `BRIEF_COMMON.md`); their JSON sits in `data/research/bundle.json` under `v27` (`tides`, `collectors`, `currents`, `whispers`, `playbooks`). `STRATEGY.md` part five is the written case.

**The ocean engine (`src/ocean.js`, pasted at `/*__OCEAN__*/`; five views in More: `tides`, `collectors`, `currents`, `whispers`, `playbooks`).** `renderTides` sorts the tides rising → turning → flat → falling and by strength, draws each as a card (direction glyph, name, strength dots, kind, flag, the folded reading, up to six evidence lines with publisher and date, drivers and risks, the predictions on record, the rumours under a Rumour tag, the artists it carries as dossier links, the places as Net jumps, the watch line, the sources), then the soundings (`ocSoundings`: the share of `RESULTS` money by category and by room, 2021–23 against 2024–26, as paired bars), the temperatures (buttons to the city on the Net), the allocation form (`#tideForm`: sum, horizon, appetite) and the reports. `tideReading({sum, years, risk})` scores the category and region tides by appetite × direction (`low` favours rising and flat, `mid` rising, `high` turning), by strength, by kind (regions at 0.8) and, for a low appetite, discounts thin evidence; takes four (low) or six tides; splits the sum by the scores; lists each with its first evidence line and publisher, the first risk of each, and the sentence that it is a reading, not advice, with the way in and out at 21–38%. `renderCollectors` lists `NET_PLAYERS` with `collector: true` (name as a jump to the Net, seat, wealth tag with its publisher, holds, named works, where, how held, the money, the deals at the top since 2020, the advisers, the documented links with their kind — a sanctions or prosecution tag flagged — and the rumour labelled), filtered by `#collQ`, then the houses of capital (`HOLD_VEHICLES`). `renderCurrents` lists `CURRENTS.cases` newest first (route as an ordered list of from → to with what, via and when; the people as the record states them with role and status; the works; what caught it; the outcome; the lesson for a compliance desk; the places as Net jumps; a button that lights the route on the Net), filtered by kind, then the free ports’ flows and the patterns (each pattern linking its cases). `renderWhispers` lists `WHISPERS.whispers` newest first (kind tag, date, about, the line, the detail, who printed it, what happened, the subjects, the sources), filtered by kind and by `#whQ`, with what is next on top and the forecasters’ records beneath (each call tagged came true / did not / open). `renderPlaybooks` draws each playbook as a `<details>` (jurisdiction, time, cost; the steps with who, time, fee, have-ready, source and flag; what goes wrong; the official links; the tool buttons — the Navigator for an export or import, the Deal Room for a consignment, the vaults for a free port, the Transformation for a loan; print this playbook, which prints one book through `body.print-one`), filtered by jurisdiction, remembering the open book. `playbookFor(words, j)`, `tideFor(words)`, `caseFor(words)` and `collectorFor(words)` find a thing by words (name, then the artists, people, works or places it carries); `ocOpen(view, {q|id|reading|temps|kind})` opens a view on a thing, lighting the card (`ocLit`), and is synchronous because `go()` renders synchronously. `window.__OCEAN = {tides, soundings, reading, collectors, currents, whispers, playbooks, playbookFor, tideFor, caseFor, collectorFor, open}`.

**The Net’s new layers (`src/world.js`).** `NCUR` (the route steps whose ends resolve to cities, as `glbArcPts` arcs), `NSTONE` (one stone per case, at the last resolved `to` of its route or its last place) and `TEMP` (city → temperature) are prepared with the players and the flows. `wdRouteKey(s)` extends `wdCityKey` with `WD_ROUTE_SEATS`: a country, an island, an offshore seat, an institution or a spelling the research wrote (‘Switzerland’ → Geneva, ‘BVI’ → Road Town, ‘Delaware’ → Wilmington, ‘Monte Carlo’ → Monaco, ‘Zürich’ → Zurich, ‘Hobby Lobby’ → Oklahoma City); a route end that names only a shell, a person or ‘offshore accounts’ draws no arc and stays in the card’s list. Layers `currents` and `temps` beside `players`, `money` and `vaults` (`G.net`); the currents draw as dashed claret arcs with the chosen stone’s route lit and a moving light; a stone draws as a dark pentagon beside the city; a city’s ring takes its temperature’s colour (hot claret, warm gilt, cool lapis, cold ink). `hitAt` returns stones; `openStone(id)` lights the currents, flies to the stone and opens the case card (sums, the route, the people as the record states them, the works, what caught it, the outcome, the lesson, the places, the sources); `openNetCity(city, focus)` adds the city’s temperature with the figure behind it, the tides that run through the city and the stones that sit in it; `openPlayer` adds the collector block (holds, named works, where, how held, the money, deals, advisers, the links, the rumour). `G.jump` takes `{stone}`, `{layer: 'currents'|'temps'|'ocean'}` (ocean lights every layer) and resolves a jumped `city` through `wdRouteKey`; the legend and the lead redraw when a layer is lit by a jump. `window.__WORLD` gains `stone`, `currents()`, `zoomSet` and `zoom()` without an argument. Forty-three cities join `CITY_LL`.

**The phone’s zoom.** `zoomSet(z)` sets the zoom directly (the pinch: two pointers tracked in `PTS`, the ratio of their distance applied to the zoom at the pinch’s start) and `zoomTo(z, dur)` animates it (the wheel, the double-tap, the two `.wd-zoomctl` buttons at the globe’s corner, which sit under the stage on a phone); both refuse a non-finite value. The globe resumes its turn after thirty seconds without a touch, as in v26.1. The real-viewport phone tests run on `build/preview.html` (which has the viewport meta; `build/rostrum.html` has no head because the artifact tool wraps it).

**The palette’s ocean functions (`PAL_FUNCS`, codes up to seven letters).** `TIDE` a category, a region or an artist (the tide, lit); `READ` a sum, a horizon and an appetite (`READ 5m 10y low` runs the reading); `FISH` a name, a city or an artist (the collector, lit, or the filter); `STONE` a case, a name or a city (the case on the Net with its route lit, else the Currents); `WHISPER` a subject (the filter) or a kind (`WHISPER rumours`); `PLAY` a task and a place (`PLAY export Italy` opens the Italian export playbook: the place is resolved with `palPlace` from the end of the argument); `TEMP` a city (its card on the Net with the temperature layer lit) or alone (the temperatures); `OCEAN` (the Net with every layer lit). The Circle’s pitch panel maps twelve more of the research’s 42 functions to codes (`CI_FUNC_CODES`: the indices and the report library to TIDE, the collection ledger and client review to FISH, the pipeline to WHISPER, the due-diligence file to STONE, the loan desk and shipping to PLAY, alerts to WATCH, the underbidder register to DEAL).

**The analyst (`src/ask.js`).** `kxBuildNow` indexes the tides (name, kind, direction, strength, the reading, three evidence lines, the predictions and the first rumour), the cases and the free ports’ flows as `current`, the whispers and the forecasters as `whisper`, the playbooks (the first six steps with time and fee) and, on a collector’s player line, the holdings, wealth, where and the sourced links; `KIND_NAMES`, `KX_PRIOR` and four `KX_INTENT` rows (where the market is going / invest / sculpture → tides; laundering, sanctions, scandal, how money moves → currents; rumour, predict, coming to market → whispers; how do I, what does it take, licence, customs → playbooks); `openRef` opens `tide:`, `current:` (a free-port ref opens the flows), `whisper:` and `playbook:` refs through `ocOpen`.

**The generator (`tools/gen_research.py`, v27 section).** The collectors join `NET_PLAYERS` as kind `collector` with `collector: true` (a collector the Net already had is extended; `COLL_KEYS` merge); a collector whose base names no city the globe knows is placed at the city the record names for the collection (`city_in` over `CITY_LL`), else held back. **The people rules are enforced mechanically:** a link to politics, finance or the law without a source of its own (vf U) is held back from the page (`LINKS_HELD`: 41 on 39 collectors today) and a case without a source is held back (`HELD_BACK`: one today); both stay in the bundle, are printed by the generator and are listed on the refresh checklist for the next run to source or drop. The “from memory” prefixes are stripped (`unmem`); stray `|emphasis|` goes (`clean_people_line`); a tide’s strength is clamped to 1–5; the whispers are sorted newest first; the patterns keep only the cases on the page. Writes `HOLD_VEHICLES`, `TIDES`, `CURRENTS`, `WHISPERS`, `PLAYBOOKS` into `src/data_net.js`.

**Files and tooling.** `src/ocean.js` new (`build.py` pastes it at `/*__OCEAN__*/`; the lint’s `ENGINE_FILES` gains it); `src/nav.css` gains the `.oc-*` rules (the cards wrap long tags and names so a phone never scrolls sideways; `print-one`); `src/world.css` the zoom buttons, the route list, the temperature line, the stone and tide rows; `src/page.html` the five sections and the More menu buttons; `src/today.js` five tiles; `src/data_circle.js` five value entries; `src/data_places.js` 43 cities (a duplicate Kyiv key removed). The artifact’s file cap (511 per version) is reached: `src/src/ocean.js` joins the published map and `src/fetch_images.py` and `src/images_manifest.py` leave it (they stay in git; `REFRESH.md` notes it). `window.__S` gains `palFuncs`, `kxKinds`, `wdCityKey`, `wdRouteKey`, `openRef`.

**Tests.** `test.js` v27: the engine loaded; the Tides (cards with evidence, soundings, temperatures, the form; a tide’s direction, strength and source; a low-appetite ten-year reading splitting across three or four tides and a high-appetite three-year reading across six with the horizon discount; the soundings; `tideFor` by name and by artist); the Collectors (cards, filter, links, houses of capital; every collector in a city; **no unsourced link shown**; Kaplan found by Rembrandt; the filter); the Currents (cases with routes and Net buttons, free ports, patterns; every case with control, outcome and sources; every person named with a status; `caseFor`); the Whispers (dated, labelled, attributed, sourced; newest first; outcomes; the forecasters’ records; the filter); the Playbooks (books, steps, print buttons, jurisdiction filters; a playbook by task and jurisdiction with every step sourced; opening by id); the Net (routes, stones and temperatures placed and off until asked; a stone’s card with the route and the record’s people; London’s temperature and tides; the route seats; `zoomSet`; the zoom buttons); the palette (the eight codes; TIDE sculpture, READ 5m 10y low, FISH Rembrandt, STONE Bouvier, PLAY export Italy, WHISPER rumours); the analyst (the four kinds indexed; six questions finding the right kind; a tide ref).

**Limits.** The tides are the trade’s published figures and the Hammer’s sample of the top, not an index; the reading is weights, not a forecast. The collectors are mostly S and U; the 37 U records are flagged, their legal and political links held back until sourced. The route arcs draw only where the record names places (36 of the cases’ 150-odd steps); the rest stay as text in the card. The whispers carry Artnet only as others relay it. The playbooks’ fees and times are the authorities’ as read on the date in the bundle, and the page says a professional’s number ends every route. Nothing on these pages is investment, legal or tax advice, and the readings say so.

## 19. v28: the desk that solves — the Brief, the worked cases, the Walls, the Sources, the company model (November 2026)

**Why.** The owner asked for the platform to solve a person’s task rather than show things: a Sotheby’s specialist in London, a collector in Singapore, a sanctioned buyer who wants a Kandinsky in New York taken to Moscow — different people, one thing in common, art and money; to operate as an advisor and assistant; and to answer five questions with research (how to solve tasks, where the houses leave value, where the leverage lies, the tech advantage, the path to profit). Six research agents wrote from briefs (`scratchpad/v28/BRIEF_*.md`, the worked-case schema and the people rules in `BRIEF_COMMON.md`); their JSON sits in `data/research/bundle.json` under `v28` (`house`, `collector`, `walls`, `value`, `tech`, `sources`). `STRATEGY.md` part six is the written case.

**The Brief (`src/brief.js`, pasted at `/*__BRIEF__*/`; views `brief`, `cases`, `walls`, `sources`).** A brief is a small record — `who` (fourteen personas), `where`, `task` (buy, sell, move, lend, borrow, insure, give, value, check, open), `from`/`to` (for buy: the room and home; for sell: where the work is and the room; for move and lend: from and to), `artist`, `cat`, `kind`, `year`, `sum`, `party` (documented; an agent in front; a designated or politically exposed person), `years`, `risk` — kept in `store('brief')`. `briefParse(sentence)` reads one from prose: the persona by its word, the task by its verb, the cities by the preposition before them (`in`/`at` the person’s city then the room; `from`; `to`/`home to`; ‘home’ meaning the person’s city), the artist by surname against `ARTISTS`, the category and the kind by their words, the year, the sum through `palSum` with years stripped first, the counterparty by ‘sanctioned’, ‘PEP’, ‘through a company’. `briefPlan(b)` runs the engines once: `navPlan` for buy, move, lend and sell (the ledger, the gates, the steps, the weeks), `dealModel` for a sale (the consignor’s net on the Deal Room’s assumed terms, named), `trPlan` for a loan, `playbookFor` for the task and jurisdiction. The pieces — `brReading` (the artist’s lots in the Hammer with record and median, the tides that carry the artist, the category and sculpture, the room’s temperature), `brMoney` (the ledger as a table with the landed total; the premium on the house’s schedule; the deal split; the loan stage; the playbook’s fees), `brRoad` (the Navigator’s steps then the playbook’s, each with who, document, time, fee, flag), `brWalls` (the gates with status — a closed road stops the memo there; the Kandinsky file’s first sentences when the counterparty is exposed, the unknown-principal file when an agent is in front; the currents’ patterns that bear on the task), `brPeople` (the Net’s players by kind in each city on the road; the collectors who hold the artist), `brCalendar` (`seasonNext` filtered to the cities), `brWhispers` (by artist, category and cities), `brRisks` (the playbook’s pitfalls, the tide’s risks, the Transformation’s sentence), `brNext` (a checklist from the task and the first road steps) and `brLetter` (a letter to the head of sale, the shipper, the lender, the registrar, the broker or the museum, with three or four asks that fit the task; ‘[your name]’; copied, never sent) — each return `{html, src}`; `briefCompose` assembles them and `renderMemo` prints the memo with the sources on the page and the sentence that it is not advice. `briefOpen(sentence|fields)` resets the unparsed fields, keeps the brief, opens the view and composes. Kept briefs (`briefs.kept`, twelve) list under the form.

**The worked cases.** `CASES.cases` (the house’s eight and the collector’s twelve, cleaned by `clean_case`) render on the same memo (`renderCaseMemo`: the reading, the money, the road with sourced steps, the walls, the people, the calendar, the whispers, the risks, the value left on the table, the next steps, the sources), filtered by kind and by words; `Run this brief live` (`briefFromCase`) maps the case’s persona, place, task, artist, category and sum into a brief and composes it, so the research memo and the engines’ memo sit side by side.

**The Walls.** `WALLS.kandinsky` and `WALLS.files` (`renderWallFile`: the one-minute summary, the walls with authority, citation, threshold, date, what it does and the case, the cases as the record states them, the lawful course by party, the other side of the border, the sources). **The Sources.** `SOURCES.sources` (kind, who, cadence, good for, price, record, how to read it) with filters, and `SOURCES.next` as the week ahead. **The company** (`src/circle.js`, `ciCompany`): twelve sliders (seats and price, house editions and price, letters and price; analysts and cost, data, hosting, compliance, growth) → `ciCoModel` (revenue by line, costs by line, the margin, the break-even seats `ceil((costs − houses − letters) / seat price)`, three years with revenue at the growth rate and costs rising 25% a year), kept in `store('company')`; beneath it the ten gaps (`HOUSE_VALUE.gaps`, with the figure and who pays), the benchmarks (`HOUSE_VALUE.model.benchmarks`, `TECH_EDGE.plan.revenue`) and what would kill it (`TECH_EDGE.plan.kills`).

**The Ask.** `askIsBrief(q)` — first person, a task verb and a known city — routes a sentence to the Brief: the turn is recorded with the memo’s head and the Brief opens composed. **The palette.** `BRIEF` a sentence, `CASE` a word, `WALL` a file, `SOURCE` a word.

**The generator (`tools/gen_research.py`, v28 section).** `clean_case` (ids, the house style, the people rules on the walls’ case lines), `clean_file` (a wall stated without a source and a case without a source are held back — `HELD_BACK`, printed and listed on the refresh checklist), the sources with ids, the week’s whispers merged into `WHISPERS` newest first without duplicates, `HOUSE_VALUE` and `TECH_EDGE`. `typo()` now rewrites the researchers’ ‘from memory’ (their own background knowledge, flagged U) as ‘unconfirmed’ on every string, so the page says what the flag means rather than where the line came from. The Hauser & Wirth currents case (v27) carries the July 2026 dismissal in the same line as the charge, from the walls research.

**Files and tooling.** `src/brief.js` new (`build.py` pastes it after the ocean; `lint_data.js` `ENGINE_FILES`); `src/nav.css` the `.br-*` rules (the form, the memo, the ledger, the gates, the file, the steps, the sources grid, print-one, the phone); `src/circle.css` the company model and the gaps; `src/page.html` the four sections and the More menu; `src/today.js` four tiles; `src/data_circle.js` four value entries; `src/ask.js` the brief route; `src/app.js` the views, the four functions, the test hooks (`askRun`, `askIsBrief`, `askNewThread`). The artifact’s 511-file cap: `src/src/brief.js` joins the published map and `src/tools/benchmarks.py` leaves it (git keeps it; `REFRESH.md` notes it).

**Tests.** `test.js` v28: the engine loaded; three sentences parsed (the Singapore buyer, the London specialist’s consignment with the work in Paris and the year kept apart from the sum, the sanctioned buyer read as exposed); the memo’s sections, the ledger with its landed total, the gates, the steps, the sources, the artist’s record and tide, the letter and the sentence that nothing leaves the terminal, the not-advice line; the Kandinsky brief with the sanctions gate closed, the road stopped and the file saying never a route, and no phrase that reads as a way around a control; a sale brief with the Deal Room’s split; a loan brief with the Transformation; a brief kept; the three views; the worked cases each with persona, place, task and sources, opening lit and running live; the Kandinsky file with eight or more sourced walls, the lawful courses and only sourced cases; the sources; the Ask telling a brief from a question and composing it; the four functions; the company model’s sliders and break-even moving.

**Limits.** The Brief composes from the terminal’s data: a persona or a city it does not know falls back to defaults it names; the letter is a draft and says so; the Navigator’s ledger is the Navigator’s (its sources on its page). The worked cases are the research’s on the date in the bundle, mostly S with the U lines flagged. The walls hold what could be sourced — the provenance and protected files are thin until the next run sources the held-back entries. The company model’s sliders are the owner’s assumptions; the benchmarks are the research’s with their flags.

## 20. v29: the audit acted on, the Eye, the School (November 2026)

**Why.** The owner was suspicious of how fast v28 arrived and asked for three things: a full audit (the minuses, what to tune, add, borrow and connect), a daily game in the manner of Anthropeum made better (a work a day on a map and a timeline, everyone competing on period and place), and an educational section that gives a newcomer ground under the feet — the archives and the data, the movement of money, the sanctions and the trade rules — with the tools to improve their own skills; all of it only after the previous message’s work had been checked.

**The audit (`scratchpad/v29/audit.json`, `audit.md`; the findings table in STRATEGY part seven).** An independent agent checked 42 citations (35 fully supported, 6 secondary entries that say more than their page, 0 contradicted, 1 unreachable), composed 25 briefs and scored them (mean 2.3 of 5), probed the engines, re-read the rules and the connections, and returned twenty findings. What v29 did with each: (1) the Hammer’s first lots carried no source — every lot now shows its record (estimate, hammer, guarantee, sale, lot, the house’s own figure where it was not in dollars, the source with its flag) and a lot without a page says so with U; the v29 research sourced 72 of the 75 first lots and added 521 sold lots with estimates; (2) a city the Navigator did not hold became the United States — `briefPlan` now composes no money, road or walls for it and prints ‘Not covered’ with the jurisdictions it does hold (the parser also keeps an unknown place instead of the stored default); (3) a closed road did not stop the memo — `plan.stop` (a designated counterparty, or a closed gate) ends the memo after the reading, the walls, the screening and the risks, with ‘No letter’ in place of the draft; (4) Christie’s premium was 28% to $2m in `SCHED` and `FEES` against the research’s 27% to $1.5m since September 2025 — corrected, and the v26.1 ‘superseded in September 2026’ note, which cited a page no research run had opened, was removed from the generator; (5) the Navigator cited a Sotheby’s page nobody opened and applied Sotheby’s schedule whatever the house — `NAV_FEE_SRC` cites the pages the research opened (the help centre, The Art Newspaper, Grossman LLP), `navPlan` takes `house`, the Navigator’s form has a house select and the Brief reads the house from the sentence; (6) playbooks served to the wrong country — `playbookFor(words, j, strict)` never serves a playbook written for another country; (7) ivory raised no gate — `BR_MATS` parsed and passed as `mats`, the ‘protected’ file opened; (8) a PEP and a designated person were one bucket — `pep` and `exposed` are two parties with their own files, and every memo carries a Screening section that says no name is screened here and names the three lists; (9) a sale memo told the consignor he keeps 100% — standard terms (10% commission, no guarantee) below the trophy band, stated as assumptions; (10) thin jurisdictions and contradictions — a research run (19 jurisdictions deepened on primary pages, South Africa and New Zealand added whole, four waiting with an apostille cell only; 12 playbooks added); the AML step’s threshold line corrected to SI 2026/621; (11) STRATEGY §5’s lawful-data claim — restated with Sotheby’s terms of use as the second wall; (12) the Lab counted 17 old collections — instrument six now counts every collection, the first lots as unconfirmed; (13) charges without outcomes — a research run (16 outcomes on the record: Bonham-Carter’s extradition withdrawn in February 2023 and no plea, SEC v. Sun settled on 5 March 2026, the Mugrabi lines corrected, Lee Jae-yong’s and Cohen’s dispositions dated); the Abramovich attribution attributed; (14) no not-advice line on the money views — every money-bearing view ends with one (`MONEY_VIEWS` in `renderView`), and the colophon says it; (15) a median from one lot — none below three; (16) route-shaped sentences — rewritten to name the control (the use tax on delivery; the Attorney General’s settlements), the Jakarta line from memory dropped; (17) the relevance filters — whispers on the artist or the route, not a city word; pitfalls by side; a tide by category; the fixed fees scale to the value; (18) the whispers are mostly facts after the event and nine tides are thin — open, for the next refresh; (19) prices known for 8 of 70 sources — open; (20) six citations that go past their page — open for the next refresh. Still open: the sanctions lists built in (the UK list is OGL, OFAC’s is public domain; the artifact cannot fetch them live, a dated name index would have to be published beside the page), and the twenty-two thin jurisdictions beyond this run.

**The host’s limits, found by the audit and confirmed by the page contract.** The published artifact runs in a frame that loads no image, stylesheet, fetch or media from any other host, silently. Three things followed: the live feeds of v26 (Frankfurter rates, the Art Institute of Chicago and Cleveland holdings, Wikipedia) never worked in the artifact and now say nothing rather than pretend (their elements stay hidden); the National Gallery of Art’s pictures on the dossiers (IIIF) have never shown there; and the Eye’s pool had to be built from pictures the page carries itself. The print buttons were dead there too (`window.print` does nothing in the frame): `printable(title, node)` saves a self-contained HTML page through the downloads capability instead, and outside the artifact the dialogue opens as before (`inArtifact()`; `window.__hosted` lets a test play the frame).

**The Eye (`src/eye.js`, pasted at `/*__EYE__*/`; view `eye`).** Four games a day, five rounds each (the record praises five; Anthropeum’s ten drew the complaint), the same works for everyone: *Where & when* — a work, a pin on an engraved mini-globe (`eyeGlobe`: `glbPlate`/`glbPlateDraw`/`glbLight` on its own `G`, the inverse projection `toLatLon` for the click, drag to turn, wheel and buttons to zoom, arrows and Enter on the keyboard, the answer and the free radius drawn at the reveal) and a year on the dial (−3000 to 2026, BCE shown); 500 points for the place on `500·exp(−max(0, km − tol)/max(600, 4·tol))` where `tol` is the granularity of the record (a city 40–60 km free, a dynasty or a country hundreds), 500 for the date on `500·exp(−Δ/max(8, 0.09·(2026 − mid)))` where Δ is the distance to the museum’s own earliest–latest range (full marks inside it); a free *Look closer* zoom; *The hammer* — a sold lot’s catalogue line with the estimate where published, name the price with fees, `1000` within 10% then `exp(−(|ln r| − ln 1.1)/0.55)`; *The hand* — a detail (a seeded zoom origin) and four names of the same period, 300/200/100 on three tries; *The forger* — one of two objects of the same kind is catalogued by the Cleveland Museum of Art itself as a modern forgery (nine definite records), 200 a pair; it plays only where the museum’s pictures can show, so not in the artifact. The day: `eyeDay()` (UTC) → `EYE_DAYS[(day − EYE_EPOCH) mod n]` for Where & when (the generator’s fixed seeded shuffle of the 1,123 Standard Ebooks paintings and the Library’s 221, five a day, 268 days without a repeat); the other games walk a fixed permutation of their pool (`eyeShuffle` with mulberry32 seeded by the pool’s size, a window per day). After every round the card teaches: the museum’s own did-you-know or first sentence (`dyk`), the record and its page, the dossier, the tide, the lots in the Hammer. The result string (◆◈◇· by quarter), the streak and the best per game (`store eye.record`), the archive (any of the last sixty days replayed from the same seed, scored and kept, not posted), the week’s league among signed-in members (`db` collection `scores/{self}`, one document a member with the week’s totals by game; rules `scores` read `view`, `scores/{self}` write `interact`; `userRef.profiles` for the names). A picture that fails to load lets the round be passed without penalty. Exposed: `window.__EYE`.

**The pictures (`tools/eye_atlas.py`, `img/eye/aNNN.jpg`, `data/eye_atlas.json`).** The open collections’ pool (1,160 Cleveland and Chicago records with the museum’s place strings, placed by `tools/gen_research.py` through `EYE_GEO` — 1,823 keys of cities, countries, cultures, dynasties, kilns and peoples, the most specific key the string carries winning, `geo` naming it) stays in `EYE_POOL` for a page served from a file or a server, where the museum’s CDN answers; the artifact needs its own files, and the only image host this session could read was GitHub. So the harvest (`scratchpad/v29/se/se_harvest.py`): Standard Ebooks keeps every ebook in a public repository whose colophon names the cover painting (title, year, artist with a Wikipedia link) and whose `images/cover.source.jpg` is the painting as taken from Wikimedia Commons or a museum; the catalogue’s 129 pages were listed, 1,179 paintings downloaded and resized, the painter’s country or city taken from the National Gallery of Art’s constituents file (V) or carried unconfirmed, the licence rule applied (the painter dead more than seventy years or the work made before 1930). `eye_atlas.py` packs them twenty to a sheet (two columns of 640 × 800 cells on the paper colour, JPEG q76), 57 sheets of about 1.25 MB, so the 511-file cap holds; a row’s `img` is `sheet:x,y,w,h` and `eyePicHtml` draws the cell on a `<canvas>` (`eyeDrawSheets`, one sheet image cached per page). The place of a Standard Ebooks painting is the painter’s city or country, said so on the card.

**The School (`src/school.js`, pasted at `/*__SCHOOL__*/`; view `school`; data `SCHOOL` in `data_school.js`).** Five paths of ten lessons (the specialist, the collector, the compliance officer, the shipper and registrar, the adviser), each lesson with its aim, the terminal’s tool (`scOpenTool` opens the view), an exercise and the answer from an opened page with its source and flag, a tick kept on the device (`store school.done`); the drills (the Eye); the ground (where each ground — the money, how it moves, the trade rules, the sanctions and AML rules, the provenance, the market now — is taught inside the terminal); 33 archives and datasets with what each holds, its access and its cost, filtered by kind; the skills by role as the houses’ own postings state them (10 roles); 29 courses and credentials with the price only where the school’s own page states it; 31 readings; six things the trade says the education on offer lacks; 17 unconfirmed items.

**The Hammer’s research (`v29.hammer`, 544 lots, 452 V from the houses’ own pages).** `HAMMER_NEW` rows (compact, `HAMMER_NEW_KEYS`) join `RESULTS` at boot with `est_lo`, `est_hi`, `hammer`, `status`, `guarantee`, `sale`, `lot`, `src`, `vf`; a lot the house priced in euros, pounds, Hong Kong dollars, won, rupees or rand carries `local` and `fx` (the dollar figure converted at the year’s reference rate: the page’s own ECB fix for 2026 and the peg for Hong Kong, annual averages carried unconfirmed before that, every conversion stated on the lot); the unsold and withdrawn lots are kept aside in `HAMMER_UNSOLD`; houses the roster lacks (Saffronart, Strauss & Co, K Auction, Seoul Auction) are named through `HAMMER_HOUSES`; a second lot with the same title keeps its own address. The Hammer’s table shows every lot’s flag; the lot page its record.

**The generator (`tools/gen_research.py`, v29 section).** `GEO_RE`/`geo_hits`/`place_work` (a key inside a longer hit gives way; the most specific tolerance wins), the pool rows and the atlas rows, `EYE_DAYS` and `EYE_EPOCH`, `EYE_FORGERIES`, the Hammer’s rows with `FX_REF`, `HAMMER_HOUSES`, `SCHOOL`; the v26.1 Christie’s note removed. **The tests (`test.js`, v29 block).** The stop, the not-covered place, the PEP file, the named house, ivory, standard terms, no median from one lot, Christie’s 27%, the Navigator’s sources and house, the scaled fees; the Eye’s pools, the day’s sameness, the scoring curves, a day played through, the summary, the archive; the School’s counts, a lesson kept, a tool opened; every lot flagged and the lot record; the advice line; the Lab’s count.

**The front, the menu and the website (v29, 23 Nov).** The page opens on Today, the magazine’s front, with the Eye’s card first; the World is one click away. The menu names the headliners (Today, the Eye, the School, Ask, the Hammer, the Navigator, the Walls, the Tides) and groups the rest under More (the market; money and law; the library; the company); Compare and Signals left the menu (still routable), the Salon became the members’ board under the company. `build.py` now also writes `docs/index.html`, a complete document beside `docs/img/` (the Library’s pictures and thumbnails, the Standard Ebooks originals at 1,000 px in `img/se/`, the atlas sheets in `img/eye/`), the website for GitHub Pages or any static host; `build/img` is a symlink to it for the preview. Outside the artifact the Eye shows the originals and the open collections’ pictures; inside it the atlas crops. STATE.md at the root is the file to read first in a new session: milestones, hard facts, the open list.

## 21. v29.1: the globe as the landing and the hub, the Eye’s levels and curve, the chapters (23 November 2026)

**Why.** The owner’s first look at v29 on a phone: the globe is the product’s signature and must be the first thing anyone sees, turning; the menu on a phone was broken (a narrow strip over the page); the Eye’s curve punished a good first try (778 km and 13 years off scored 285 of 1,000); the Eye’s globe did not pinch; a zoomed picture could not be panned or zoomed back; the Eye should be reachable from the globe like the Net or the Shifts; the arcs on the Net should say how much, from where, to where; Latin America, Africa and much of Asia were missing; the sections should lead to one another like chapters; and three levels of difficulty.

**The landing.** `route()`/`restoreAddress()` open `world` again (`current='world'`); Today is one tap away. On a wide screen the World keeps the full menu (the `body.on-world` folding rules are gone from `style.css` and `ask.css`; the ≤1100 px media query still folds it to Menu). The phone menu: `ask.css`’s `.nav{position:relative}` (the anchor for the More panel) had overridden the phone’s `position:fixed`; it is now scoped to wide screens, and the open menu scrolls within the viewport.

**The Eye on the globe.** `WD_MODES` gains `eye`: `drawEyeDots` draws every distinct place a work in the pool was made (`G.eyeDots` from `__EYE.pools().where`, built once; big-tolerance places as larger dots), `lead()` says how many tests were played today, `openEyeCard` puts Today’s game chooser (`tdEyeHTML`, without its heading) in the World’s card with `data-eye-go` bound to `go('eye')`.

**The curve (`eyeScoreWhere`).** Place: `500·exp(−max(0, km − tol)/max(1500, 6·tol))` — GeoGuessr’s world scale is 1,493 km. Date: a free window of `2 + 3% of the age` years around the museum’s range, then `500·exp(−d′/max(20, 15% of the age))`. A verdict word (`eyeVerdict`: a connoisseur’s eye ≥ 90%, a good eye ≥ 70%, close ≥ 45%, in the region ≥ 20%, far off) sits beside the score.

**The levels (`EYE_TIERS`, `eyeTier`, `eyeFame`, `eyeTierPool`).** Easy keeps to the famous — the Library’s works (fame 2) and painters the dossiers hold (`ARTISTS`, `ARTIST_BORN`, the Library’s painters; matched by surname and first initial, `eyeNameKey`); Expert keeps to painters the dossiers do not hold, named (no anonymous, workshop, follower, school of); the Hammer’s easy level is lots of US$1m and above, expert under US$500,000; the Forger has no levels. The day’s works at a level are a seeded permutation (`day·7919 + tier·131 + mode`, one painter a day) — the same for everyone; Standard keeps `EYE_DAYS`. Sessions and records are keyed by level (`eye.<mode>.<tier>.<date>`, `eye.record[mode:tier]`; Standard keeps the old keys); the league counts Standard only. The Hand’s pool now holds the harvested paintings too (`eyePoolHand`, `src:'se'`, drawn from the sheets), so the expert level has hands the dossiers do not hold, and its distractors come from the level’s own pool.

**The zoom.** The Eye’s globe: `EYE_ZMAX = 14`; two pointers pinch, a double tap (touch) or double click zooms 2.2× and back, the wheel, ＋/－ and the keyboard go through one `setZoom`. The picture: `eyeViewer(fig)` on the `.eye-frame` wrapper (`eyePicHtml` wraps the `<img>`/`<canvas>`) — the wheel zooms at the pointer, a drag pans when zoomed, two pointers pinch about their midpoint, a double tap zooms to 2.6× at the point and back, `Look closer` jumps to a seeded spot and back to the whole; `touch-action` is `pan-y` at 1× so the page still scrolls, `none` when zoomed. The Hand keeps its own staged detail.

**The money on the arcs.** In the Net the largest flows in view (6 at 1×, more as the globe zooms) carry their sum at the crown of the arc (`mm(f.v)`, gold for consignor → room, blue for room → buyer, labels that would overlap are skipped). The ‘cities on the net’ card opens with **The corridors**: the sums by corridor from the documented sales since 2020 (`netCorridors`), with the honest coverage line — how much of the total has a consignor’s city on the record, how much a buyer’s; the rest is not reported and not guessed. The official customs corridors (HS 97) and the South are a research run in progress (`data/research/v30/`).

**The chapters (`READ_ON`, `ensureReadOn`).** Every section ends with ‘Read on’: three to five sections that follow from it, each with a line on why — wired through `ensureAdvice`, so a view that redraws itself gets it back. The World carries none (its card and modes are its chapters).

**The website’s daily documents (`liveStatic`).** Outside the viewer (no `window.claude`, served over http), the page reads `live/status.json`, `live/read.json`, `live/sales.json`, `live/wire.json` and `kb/index.json` beside itself, through the same validators as the database documents; the daily desk will write them into the repository once it exists (STATE.md).

## 22. v30: the customs corridors and the South on the globe (23 November 2026)

**Why.** The owner asked for Bloomberg’s precision on the globe — every arc saying how much, what, from where, to where — and for Latin America, Africa and the rest of Asia, which the Net lacked. A research run (`data/research/v30/`, an agent with 40 searches and 70 fetches) returned two files: `trade.json` — the bilateral trade in works of art (HS chapter 97) for 2025 (2023 where the mirror carried no later year): 66 corridors, 40 economies’ totals, 7 caveats, read on mirrors of UN Comtrade (Trading Economics, TrendEconomy), World’s Top Exports (HS 9701 by country) and the Art Basel & UBS report (USITC figures); no statistics office’s own page could be opened, so every row is S — and `south.json` — 99 players, 22 market paragraphs and 28 wire items for São Paulo, Rio, Mexico City, Buenos Aires, Bogotá, Lima, Santiago, Lagos, Cape Town, Johannesburg, Accra, Nairobi, Marrakech, Cairo, London’s African hub, Taipei, Jakarta, Bangkok, Manila, Hanoi/Ho Chi Minh City, Karachi/Lahore and Dhaka (52 S, 3 V, 44 U — the U players are carried from memory and say so; Lima, Accra, Cairo, Bangkok and Hanoi are sketches).

**The generator (v30 section).** The South’s players merge into the Net like the East’s (a player the Net holds is extended; new ones carry `south: true`), its markets and wire join theirs (the wire chip reads ‘The wire: East and South’). `TRADE_LL` places each economy at its trade city (the United States at New York, Switzerland at Geneva, China at Shanghai, …); `NET_TRADE` carries the flows (`from`, `to`, `a`, `b` = [city, lat, lon], `hs`, `year`, `v` in US$ m, `src`, `vf`, `note` with the reporter and the HS split), the totals by economy (`exp`, `imp`), the caveats and the unconfirmed. A corridor without coordinates, a value or a source is held back and counted.

**The World.** The Net gains a **Trade** layer (on by default): claret arcs between the trade cities, width on `log10(1 + v/100)`, the largest in view labelled `US→GB $2.36bn` (7 at 1×, more as the globe zooms); the lead says how many corridors are in the lens and the largest with its reporter; the legend names the layer. The ‘cities on the net’ card opens with **The customs corridors**: the corridors in the lens with the reporter named and a source link each, then the totals by economy; the caveat in its own words — a corridor seen from both ends can differ by an order of magnitude (Switzerland → United States: US$813m as Switzerland declares it, US$188m as the United States records it), a free-port move is not a sale and a sale is not always a move. The sales corridors (§21) follow beneath. **Open:** the official pages (Comtrade Plus, USITC DataWeb, Eurostat Comext, Swiss-Impex, HK C&SD) for V flags; imports for the sixteen economies that carry only HS 9701 exports; the corridors the mirrors did not surface (UAE↔UK, China↔US, Germany↔US, Canada↔US, Mexico→US, the African and South-East Asian pairs); the 44 unsourced South players for the next run.

## 23. v31: the luxury register (23 November 2026)

**Why.** The owner wants the interface of a Geneva private bank or a limited catalogue: nothing jarring, every motion smooth and immediate, the aesthetic of a place where the eye rests. Two research runs (`data/research/v31/`): *luxury-interface.md* — the laws the houses practise (Hermès, Patek, Pictet, Loro Piana, Gagosian, Christie’s, the Rijksmuseum; Apple’s HIG and Material on motion; Linear, Stripe, Bloomberg on density), with 34 cited pages — and *interface-audit.md* — fifty irritants in our own screenshots, ranked, each with the rule as it stood and the fix.

**The zoom (`world.js`).** A target the frame loop chases by exponential smoothing in log space (`G.zz={to,tau,anchor}`; τ 100–260 ms), so a wheel tick, a button or a key answers at once and settles without a jolt and successive ticks accumulate; wheel deltas normalised by `deltaMode` and scaled proportionally (a trackpad pinch and a mouse notch feel alike); the place under the pointer stays under it (`zoomAnchorAt`: the rotation corrected by up to three fixed-point steps each frame). `WD_ZMAX` 6; `drawCities` shows every known city from 1.6×, named from 2.3×.

**The layer (`src/polish.css`, pasted last).** The fixes applied from the audit: 1–2 the Eye’s and the School’s page head; 3 ink as the action colour (`.btn.primary`, the Today ask, the landing eyebrow in gilt) — the red keeps the mark; 4 semantic flags in the Hammer (`vf v/s/u`, one markup line in `app.js`); 5–7 the level row, the orphan card, one left edge; 8–11 the masthead in true capitals at 11.5 px/.14 em, one colour, a 2 px ink mark that meets the bar’s rule, the tools as text behind a hairline, no synthesised small caps anywhere; 12–14 the globe panel’s tabs, readings and ask bar as lines, the legend without glow, the lead without the legend’s prose; 15–18 the Hammer without stripes, boxes or always-on sort arrows, one voice in the summary; 17 fields as underlined lines with a fine chevron (`--chev`), textareas boxed; 19–20 the Navigator’s fieldsets; 21–23 the audience strip, the status and the hero’s links as italic lines; 24–29 the Eye’s picture on the plate, the scores in ink, the glyphs quiet, one zoom glyph set; 30–31 the School’s sticky section line and ruled chapters; 32 `accent-color`; 33–35 motion tokens (`--t-fast` 120, `--t-base` 220, `--t-slow` 420 ms, `--ease`) on every control, the More panel and the palette fading; 37 one focus ring on `:focus-visible`; 44 one underline; 46–49 the phone’s targets, scrolling tabs, the zoom under the globe, one gutter. The picture develops (blur → sharp, `img.ready`), swaps in the museum’s print-size file on the first zoom on the website, and sections fade and lift in; all off under `prefers-reduced-motion`. **Open:** the hero on Today on the `.hero` pattern; the §3 token system adopted sheet by sheet; thirty button styles to two; the two-tone wordmark.

## 24. v32: the plate on its own canvas, the arcs that open, the Eurasian corridors, the spreads (23 November 2026)

**Why.** The owner’s check of the luxury work found the globe turning with a slight lag and not turning at all when the pointer rested on it; the Net’s arcs were lines without a record behind them; Moscow had no arcs; the market summaries were five pages where one was wanted; the small text was faint for a reader on a phone.

**The plate (`world.js` `drawPlate`, `.wd-pl`).** The stage holds two canvases: `.wd-pl` beneath, with the halo, the sphere, the graticule, the hatching, the borders, the light and the gilt rings; `.wd-cv` above, with everything that moves (cities, pins, arcs, dots, the hover) and the pointer. `draw()` builds a key from the rotation quantised to half a device pixel at the equator (`qd`), the zoom, the size, the pixel ratio, the Shifts tint, the theme and the era; the plate is redrawn only when the key changes, so an idle frame in the Net — the dashed lights moving, the globe still — costs the overlays alone, and a slow turn redraws the plate every other frame. The plate is never blitted between canvases (a scaled `drawImage` of a 4-megapixel canvas was the slowest primitive measured); the compositor stacks the two layers. `glbPlateDraw` culls every hatch segment and border run outside the frame (`off()`, `outp()`), which is most of the sphere at 3× and above; the graticule is dropped above 4×. The measurement script is `scratchpad/perf_frames.js` (median rAF interval and the profiler laps in `window.__wdProf`): in this container (software GL) a frame at 3× fell from 33–50 ms to 16.7 ms median.

**The turn.** `spinning()` pauses on a hit under the pointer (`G.hover`), not on the pointer’s presence (`G.hovering`); the turn resumes after ten quiet seconds up to 2.2× and slows with the zoom (`WD_TURN·zoom`), so the surface moves at the same speed on the screen whatever the view.

**The arcs and the dossier.** `hitAt` tests the money arcs and the corridors by segment distance (front-facing only), so `tipFor` and `clickHit` open a lot (`openLot`) or a corridor (`openTrade`: both directions, the reporter, the two economies’ totals, the sources, the caveats). `openNetCity` is a dossier in reading order — the market (with the research’s player ids turned into links by `mkText`), the Russian market and its corridors story for Moscow (`NET_RUSSIA.corridors`), on here this season, the wire, the money through the city, the customs corridors, the players folded by kind, the vaults, the temperature, the sunk stones, Read on; the city is the headline and the counts the eyebrow.

**The corridors (`tools/gen_research.py`).** `data/research/v32/eurasia-trade.json` (partner-reported HS 97 flows for RU↔AE/GB/FR/HK/IN/TR/CH, chapter level only, one row per corridor and year; totals, routes, houses, walls, the Moscow dossier) is merged after the v30 corridors: `TRADE_LL` gained the Eurasian trade cities; `trYears()` labels a set of corridors by the years it spans. The ten Moscow houses and fairs and the eleven lenders, free ports and rails of `capital.json` join `NET_PLAYERS` through `add_player` with the kinds read into the Net’s vocabulary (`KIND_MAP`; `payments` added to `WD_NET_KINDS`); the capital files and a `russia-corridors` file (the Eurasian walls as walls, its routes as cases) join `WALLS.files` through `clean_file`, so a file without a source is held back as before.

**The spreads (`app.js`).** `SPREADS={market:[pulse,signals,season,horizon,whispers], players:[houses,people,collectors]}`. `go()` renders every member, `spreadNav()` orders the chapters where the first stood and puts a chapter strip at the head of the first, `show()` turns the members on together (`in-spread`, `after` for the chapter rule), `ensureReadOn()` reads on once after the last chapter; a member’s address (`#season`) opens the spread and scrolls to the chapter, so every old link holds. The menu lists the World first and the two spreads under More.

**Contrast (`style.css`).** ink2 #b5afa5 / #484c54 and ink3 #9f998f / #5c5951 (8.2:1 and 6.0:1 on the paper of each theme); the light gilt #7a5b10 (5.6:1 on the ground) with gilt2 to match; the placeholder reads the token.

**Beyond painting (`NET_CATEGORIES`, `openCategories`, `openCategory`).** The fourteen categories of `data/research/v32/collectibles.json` are written as `NET_CATEGORIES` (id, name, size as the rooms state it, record, hubs, player ids, walls, note, sources, flag); their players, the collectors a source places in a city, the market paragraphs (a `beyond` field on an existing market row, a new row for Kyiv, Riyadh, Monterey, Munich, Cologne, Dallas, Bedford, Mumbai) and the wire join the Net through the same `add_player`/markets/wire paths, and a city the globe did not know is added to `CITY_LL` from the research’s own coordinates (`city_key`). The legend carries “Beyond painting: 14 categories”; the category card lists the size, the record, the rooms (as city buttons where the city is on the Net), the players, the walls, the note and the sources; a city dossier shows its “Beyond painting” paragraph and the categories traded there. A collector whose source gives no city (“United States”, “not stated”) is held back, as the people rules require.

**The landmarks (`data/landmarks.json`, `tools/gen_landmarks.py`, `drawLandmarks`).** One engraved building per city, drawn by the desk as polylines in a 100×100 box (the ground at y=100; `tools/landmarks_preview.py` renders a contact sheet with the 40-px test). `drawLandmarks` runs after `drawCities`: from 2.4× each landmark whose city is front-facing and in the frame is drawn standing on its point, scaled to 34–92 px with the zoom, closed paths filled with paper to mask the hatching, strokes in ink at a constant screen width; the first time a city comes into view at this zoom it unfolds upward over 650 ms with an ease-out-back (`G.lmBorn`), and `kick()` keeps the frames coming while any is growing; under 2.3× the births are forgotten so they unfold again. Reduced motion draws them at full size at once.

**The backdrop (`.wd-stage::before`).** When the globe is close its limb passes under the panel; from 1.25× the wrap carries `wd-zoomed` and a paper strip the width of the panel fades in behind the lead, the controls and the legend, fading to the globe at its right edge. The phone’s stacked layout never shows it.

## 25. v33: the close view and the historical globe (23–24 November 2026)

**Why.** The owner’s screenshot of the Eye over France showed a blank country: nothing to orient by. And the brief for Then was the whole
of it — the Earth turning back, borders, empires, armies, wonders rising and falling, the people and the art of each century, from
academic sources.

**The close view (`data_regions.js`, `glbCloseDraw`, `glbPlacesDraw`).** `tools/gen_regions.py` reads Natural Earth (public domain):
the 10m admin-1 boundary lines at MIN_ZOOM ≤ 7 (the regions of France, the Länder, the Italian regions, the US states, the Chinese
provinces …) simplified at 0.04°, the 50m rivers (scalerank ≤ 6), the 50m lakes (≤ 3) and the 50m populated places (1,251 with
scalerank and the capital flag), written as integers in hundredths of a degree, delta-encoded (`glbDecode`). Both globes draw the water
from 1.8× and the regions (dashed, faint) from 2.2× on the cached plate, and the places as dots with names by rank and zoom
(capitals and the largest from 2×, names from 2.6×, collisions skipped); the World skips the places it already names. The hatching
thins beyond 3× (`za`). A `scalerank` of 0 is the most important place: `rank()` guards the Python `or` trap that first turned Paris
into a rank-9 town.

**The historical globe (`world.js`, the v33 block before `drawThen`).** `HISTORY` (from `tools/gen_history.py`) holds the centuries,
the events, the wonders, the people and the list of border years; `HIST_ASSETS` maps `all` to an asset URL in the artifact; `WONDER_ART`
holds the wonders’ line art. The borders: `histGet(y)` fetches `hist/all.json` once (the website) or the asset (the artifact), prepares
every snapshot (`glbDecode`, the hue from the name) and redraws; `histSnapYear` picks the latest snapshot not after the year;
`drawHistBorders` paints the states on the plate (the plate key carries the snapshot year) and `drawHistLabels` names the largest in
capitals, as many as the zoom allows; the lands the basemap names by their way of life (`histState`) stay unfilled and unnamed. The
events: a point pulses for twenty-five years after its date; a route is drawn as far as the year has travelled it, with a head
(`eventsAt`, `routeV`); a voyage is dashed, a plague claret. The wonders: `wondersAt` scales each by its rise over the forty years before
it was built and its fall over the forty after it was lost; `drawGlyph` draws the art standing on the site, a plain pyramid where there
is none. The people: squares at their cities, alive from fourteen. Hits, tips and clicks open `openEvent`, `openWonder` (with the glyph
drawn on a canvas in the card) and `openPerson`; the year card opens with `centuryHTML` — the population with its source, the powers as
buttons that fly to their capitals, what moved, the art, the events within twenty-five years, the wonders standing, the people alive.
`setYear` nudges `G.vel` against the direction of time so the globe turns back when the years do. The licence of the borders
(GPL-3.0, aourednik/historical-basemaps) is named in the legend and in `data/hist/index.json`.

## 26. v34: the living globe, denser and in pictures (24 November 2026)

**Then, the borders.** `histTier(p)` sorts every polity of a snapshot into a state (2), a people or a culture without a state (1) or land
named by its way of life (0, hatching only) by its name (`HIST_LAND`, `HIST_FOLK`, `HIST_NOTFOLK`). `drawHistBorders` draws states with a
wash and a fine ink line and peoples with a paler wash and a dotted line; from 1.5× the rings are smoothed (one Chaikin cut), drawn on an
offscreen canvas, cut to the land with `destination-in` against `NE_LAND` (Natural Earth 10m land, `tools/gen_regions.py`) and given an
inner band of colour. `glbPlateDraw(…,{borders:false})` and `glbCloseDraw(…,{regions:false,coast:true})` keep today’s borders and regions
off the Then plate. `histSnap(y)` prefers the close set (0.1°, `tools/gen_history_borders.py --fine`, four chunks by era fetched once the
view is near; `HIST_ASSETS.fine` in the artifacts). `setYear` holds the view when the zoom is past 1.15, the reader holds the globe or a
place is focused. **Then, the content.** Events carry `tier` and `c`; `eventsAt` shows tier 1 at every zoom, 2 from 1.6×, 3 from 2.4×;
`routeProgress` paces a road by `when`; `EV_STYLE` styles migrations, epidemics, journeys and voyages; `G.layers` puts them out from the
legend. The year card adds the century’s `life`, `food`, `smell`, `trouble`, the century’s other events and the cities; `openCityHist`,
`openConflict`, `openObject`/`openObjects`. `wdPop` interpolates `HISTORY.pop` (log-linear) and the UN projection; the rail runs to 2100
(`WD_END`) with a dashed reach past now. **Now.** `drawObjects` (OBJECTS) and `drawToday` (WORLD_NOW conflicts) are layers of Now.
**Pictures.** `lotPic`/`lotPicFig`/`lotThumb` in app.js: the Library’s copy, a Commons file (`LOT_PICS`, hotlinked by
`Special:FilePath`), or `wikiPic(title)` — the lead picture of the Wikipedia article, kept only when hosted on Commons and when the
Commons licence (`extmetadata`) is Public Domain, CC0, CC BY or CC BY-SA; the artifact links out instead. `HIST_PICS` (99, files in
`docs/img/v34`, assets mapped by `data/pic_assets.json` in `build.py`). **The live desk.** `live/lots` (`lvLot`, `liveLots`) adds sold
lots between rebuilds; `tools/desk_files.py` writes `docs/live/*.json` and `docs/kb/index.json` from a dump of the database. **The Eye.**
`EYE_RAIL` (piecewise, to 2026), `eyeN` (5/10/15), `extra` rounds, `EYE_TIERS` with `EYE_MARGIN`, `eyeMvOf`/`eyeMvPool` (artists or date
and place), `eyeViewRound`, and the history game (`eyePoolHistory`).


## 27. v35: the educational atlas — map styles, two languages, Russia in depth (24–25 November 2026)

**The map beneath the globe (`src/relief.js`).** `rlRender(style, view)` draws one full-screen quad in WebGL (2 where available, else 1):
the fragment shader inverts the world's orthographic rotation for each pixel (`lon0`, `lat0`, `cx`, `cy`, `R`) and samples an
equirectangular picture — `relief` (Natural Earth II land cover and shaded relief), `ink` (Natural Earth grey relief, tinted from the
theme's ground to paper), `satellite` (NASA Blue Marble); gradients are picked across the date line (Tarini's trick) so no seam shows. The
plate canvas (`drawPlate` in `world.js`) takes the result with `drawImage` after the sphere's fill; the engraving's hatching is skipped
(`glbPlateDraw` `opts.noHatch`) and the borders, washes and labels adapt (`G.relStyle`: dark ink and a light halo over the relief).
`rlHdPatch` composes up to 3 × 3 tiles of the 10m relief (`docs/img/relief/hd/<col>_<row>.jpg`, 16 × 8 tiles of 22.5°, 1024 px) under a close
view (zoom ≥ 2.2) into a second texture the shader reads inside its bounds (website, WebGL 2). Styles per mode (`rlStyleFor`, remembered in
this browser): Then opens in relief, the market's modes engraved; the control `.wd-mapctl`. `RELIEF_ASSETS` (build.py from
`data/relief_assets.json`) points the artifacts at their uploaded pictures.

**History before states, softer guesses.** `histSnapYear` returns null before the first snapshot (3000 BC): the Ice Age shows events and
movements, not the map of the first states. A people drawn over more than 150 square degrees (`p.a`) is a faint wash without a border.

**A card for any state in any year.** `openPolityAt(lon, lat)` finds the smallest polity of the year under the tap (`polHas`, ray casting in
lon/lat shifted to the tap's meridian), then shows `wdFillWiki` (the English article by `wikiSummary`, with a search when the name has none;
the Russian one through the language links when Russian is on; the lead picture licence-checked by `hydrateWikiPics`), the century's power
line, the events, living people and cities of our data inside its borders, and for Rus' and Russia the ruler of the year (`ruRulerAt`).

**Two languages (`src/i18n.js`).** `L10N.lang` ('en' | 'ru'), switched in the header (`#langBtn`), remembered in this browser. The Russian
pack (`docs/i18n/ru.json`, an asset in the artifacts via `I18N_ASSETS`) has three parts: `data` — keys naming a field of a row
(`ev.<id>.n`, `cent.<y>.life`, `mov.<id>.what` …; `l10nSlot`) set in place on HISTORY, WORLD_NOW, HIST_PICS, MOVE_TODAY, OBJECTS and
MOVEMENTS while Russian is on (the English kept in `L10N.en` and restored); `pol` — the names on the historical map (`wdPol` as the globe
draws); `ui` — interface texts matched whole with their numbers written # (`l10nText`), applied by a MutationObserver to text nodes and
to placeholder, title and aria-label. The Then lede, its legend and the Russia layer are composed in both languages in code. Tools:
`i18n_extract.py` (the data's texts) and `i18n_ui.py` (the interface fragments of the templates) write `data/i18n/src/`; translators write
`data/i18n/ru/` under `data/i18n/GLOSSARY.md`; `gen_i18n.py` assembles the pack (drops a translation whose # count differs).

**Russia in depth (`src/russia.js`, `RUSSIA` in `src/data_russia.js` from `tools/gen_russia.py` and `data/research/v35/`).** Bilingual rows
({en, ru}; `ruT`), places as [lon, lat]. `ruAttach(api)` receives the world's handle (`openCard`, `flyTo`, `setYear`, `zoomTo`, `projInto`
…); `ruDraw` draws on the Then globe the capital and ruler of the year (a gilt star), the ruler's places when close, the buildings of a city
by the year they rose, a journey or a life drawn point by point as the camera follows (`ruPlayJourney`), a story's road and the ring at its
place; `ruHits`/`ruClick` join the world's hit test. Cards: the hub (rulers by dynasty, stories, literature by school grade, primary
sources by kind, cities, the United States), a ruler, a story step (`ruShowStep`: picture, text, a quotation from the record, people,
"meanwhile in the world" from the synchrony rows; arrow keys step), a work (settings, characters and their prototypes, real people), an
author (the life, drawable), a source (excerpt, full text), a city (population sparkline, buildings, old photographs). `G.ruCard` keeps such a
card open while its story moves the year. The reigns run as a ribbon on the rail (`.wd-reigns`). Commons files in these cards are shown only
after `hydrateCommons` reads their licence from the Commons API. The archive desk (a weekly scheduled task) appends rows from
`data/research/v35/QUEUE.md`; `gen_russia.py` reads `rulers_*`, `stories_*` and `sources_*` by pattern.

## 28. v36: the measured map — room for every name, the land itself, the place close up, 1812 (25 November 2026)

**Room for every name.** Every label of the Then globe shares one occupancy list per frame (`boxes`, `boxFree`, `placeLabel`), now opened
by the page's own furniture (`uiBoxes`: the lead column — all of it when the globe is zoomed and the column is shaded — the key, the ask
field, the rail, the map and zoom controls, an open card; refreshed every 400 ms). The Russia layer draws into the same list (`G.boxFree`,
`G.boxTake`): a label without room on the right tries the left, then gives way. The wonders' sketches are drawn after the names and only
where the names left room (15–30 px, never more); else the small mark. The key folds into one button (`.wd-keyb`, remembered); the map's
styles are one slim segmented row beside the zoom buttons. Painters' names come in Russian from the pack's `names` part (`L10N.name`).

**Apolitical for now.** The historical rail ends with 2022 (`WD_END`; no projection); today's conflicts belong to the Now globe only
(`todayAt` below `WD_NOW` is empty) and the war in Ukraine is left off both (`WD_HELD` filters the conflict rows and the month's items);
`gen_russia.py` drops rows after 2022 and rows from 2014 about the war (`CUT`, `HELD`); the key says the years since are being prepared.

**The land itself (`src/data_geo.js`, `tools/gen_geo.py`).** Natural Earth (public domain): rivers at 1:10m across Eurasia (15°E–180°,
36–78°N) and at 1:50m elsewhere, lakes and reservoirs (each reservoir drawn from the year its dam closed — the plate's key carries the
count), seas, ranges, plains, deserts, plateaux, peninsulas and peaks; lines simplified (Douglas–Peucker) and stored as integer steps in
hundredths of a degree. Rivers and lakes go on the plate (`drawGeoPlate`, before the borders); the names (`drawGeoLabels`) last on the top
canvas, giving way to history; more appear with each step of zoom (`geoRiverMax`, `geoLakeMax`). Russian names from Natural Earth, rivers
from `RIVER_RU`. The globe now zooms to 16× (`WD_ZMAX`).

**The place close up.** A name opens its card (`openGeo`): Wikipedia, and `wdPlacePics` — Wikimedia Commons files near the point
(GeoData) and found by name, shown only once their licence is read (`WP_LIC`), split by the year taken into *then* (to 1930) and *now*
(from 1990). At 4.5× and more a click on the map opens the point itself (`openPlaceAt`): the state of the year, the Wikipedia articles
near it, the photographs. The Russia layer opens the same card from any named place (`data-ru-place`: an author's life, a building of a
city, a battle, a scene); a story's step and a city show the photographs of their place under the text. The website only; the artifacts
link to Commons and Wikipedia's Special:Nearby.

**The economy (`src/data_econ.js`, `tools/gen_econ.py`).** Works, mines, armouries, yards, mills, plants, dams and ports from the year each
began (squares by kind from 2.6×, names from 4×), canals, tracts and railways from their opening, trade routes while they ran;
`openEcon`, `openEconAll` (the hub's “The economy”).

**1812 (`RU.war1812`).** From `data/research/v36/war1812.json`: battles (with both sides' strength and losses as the cited source gives
them, flagged), the year's events, the scenes of War and Peace at their places and dates (quotations in Russian and in a public-domain
English translation), the characters and the real people behind them, the monographs, the primary sources (joined to `RU.sources`), and
where 1812 sits in the school course; `ru1812Open` (tabs), `ru12Battle`, `ru12Scene`, `ru12Char`; battles and scenes of the year drawn on
the globe. Stories `war-and-peace-1812` and `home-front-1812` from `data/research/v36/stories_1812.json`.

## 29. v37: the time machine and the lock (27–30 November 2026)

**The lock.** (Since v38 it covers every `.html` under `docs/` — the atlas and `docs/chrono/index.html` — with one salt and key per
deploy and a fresh IV for each page, so one entry opens them all; see §30.) `tools/lock_site.js`, run by `.github/workflows/pages.yml` on the copy of `docs/` it deploys (the repository keeps the plain
page): the page is gzipped and encrypted with AES-256-GCM under a key derived from the password (PBKDF2-SHA-256, 600,000 rounds, a fresh
16-byte salt and 12-byte IV each deploy); `docs/site.bin` is `SBH1` + salt + IV + ciphertext, and `docs/index.html` becomes a small gate
(WebCrypto, DecompressionStream) that writes the page in place. "Remember" keeps the derived key, not the password, for that deploy's salt
(`localStorage['subhasta.sitekey']`). Without the secret `SITE_PASSWORD` the gate says the site is closed and `site.bin` is not written.
The other files beside the page, and the repository itself, stay public.

**The record.** `data/research/v37/` under its `CONTRACT.md`: `material.json` (armies, uniforms with their colours, weapons, rations,
daily life, what was built), `day.json` (the weather by day; three fields — features of the ground, units with positions at stated hours,
the hours' events), `people.json` (the people on the field, voices, Moscow, prices, sources). `python3 -I tools/gen_field.py [folder]`
writes `src/data_field.js` (`FIELD`): coordinates as `[lon, lat]`; every hour and position carries `m`, minutes from 00:00 of the battle's
first day (a word such as dawn or evening is mapped to an hour), and `days` lists the battle's dates; a unit without a uniform of its own
takes the typical one of its side and arm (`ARM_UNIFORM`) and is marked `uniform_typ`.

**The engine.** `src/field.js`. `fldHas` (a field centre, three units, three hours); `fldOpen` builds the overlay `.tm`: the canvas, the
header with the day's weather, the views (from the ground or from above; 1812 or today), the soldiers, the hour's panel, the selection,
the rail with play. `fldAt` eases a unit between its stated positions; `fldSky` gives the sky by the minute (night, dawn, day, dusk; fog
on the first day until `fogUntil`); `fldProj` projects the ground view (heading, zoom) or the top view; `fldDraw` collects the labels by
priority and draws each only where there is room and never under a panel. `fldSoldierSVG` draws a figure from `colours` (coat, facings,
collar, cuffs, trousers, headwear, plume, metal; eight kinds of headwear); `fldWeaponCard`; `fldSoldiers` (the gallery by army). Hook
`window.__FIELD`. Entered from the 1812 hub and from a battle's card (`ru1812Open`, `ru12Battle` in `src/russia.js`).

**Thin places, flagged in the data.** Most unit positions are read from battle maps; twelve units have two positions only; sunrise and
sunset are computed; allied uniforms are few and the Russian Guard has none of its own; picture candidates on thirteen rows; ten Moscow
witnesses without a quotation; one voice quoted in Russian.

## 30. v38: ChronoGlobe, Phase 1 — the core of time and the globe (30 November 2026)

A second product in the same repository, under `chrono/` only (Vite 8, strict TypeScript 7, Three.js 0.187; `chrono/README.md` has the
commands). Its constitution is `CLAUDE.md`; its six review commands are in `.claude/commands/`. Nothing of the atlas is imported by it
and nothing of it by the atlas: they share `data/research/`, the relief pictures in `docs/img/relief/` and the site's lock.

**One number.** The film is a pure function of `t` in 0–1: `sampleFrame(era, t)` (`chrono/src/core/frame.ts`) returns the camera, the
date, the sun, the air, every line's progress and the titles. `Clock` (`core/clock.ts`) only moves `t` (playing, a damped spring under
the hand, an arc for a jump). A scene is held for 54 % of its span and the flight to the next takes 46 %; the calendar and the light
stand still in a hold and run in a flight.

**Date and place.** A line's timetable is kept in days (`Track.keys` in `core/era.ts`), not in places on the timeline, so a line moves
with the calendar and stands still with it: the date on the screen always finds an army's head where the army was that day. A date on
a point of a path is the day the head leaves it; where an army came days before it left, the day it came stands on a point just short
of the node. A strength's place on a line is given by the package as a share of the path along its straight legs and carried onto the
drawn line (a centripetal Catmull–Rom spline through every point of the path), exactly where it stands on a point of the path. The
number on the screen is never interpolated: it is the figure of the last point the head has passed. Tests in `chrono/tests/era.test.ts`
hold all of this (Smolensk, Borodino, Moscow, Maloyaroslavets, Studyonka, Kovno on their days; no line moving in a hold).

**The era package.** `chrono/src/types/chronoglobe.ts` (schema 1.0) and JSON under `chrono/src/data/eras/1812/`; `checkEra`
(`core/validate.ts`, zod) is the full check, run by the tests. `tools/gen_era_1812.py` writes `vectors.generated.json` from Minard's
tables (`data/research/v38/minard/`) and the research record of v36: the numbers are Minard's, untouched; his geography is a scheme, so
a node he drew at a town is put on that town and a node between two towns keeps its place between them (`PIN`, `NEAR` and the note
above them; `data/research/v38/README.md` says what this does not settle).

**The globe.** `chrono/src/globe/`: the earth is baked once into a styled texture (relief and ink, the close tiles of the theatre) and
lit per frame by the sun of the date and hour; ribbons whose width is the count (rounded ends, a pool of light at the head of a ribbon
that carries a count, plain lines dashed with an arrowhead); rivers as constant-width lines; DOM labels with collision avoidance whose
set depends only on the frame; a camera pose solved so the limb stays in the frame. `Stage` owns the renderer and disposes of it.

**The page.** `npm run pack` folds the build into one page twice: `docs/chrono/index.html` for the website (relief from
`../img/relief/`) and `chrono/dist-artifact/` (the page in the artifact's content form and the four relief files beside it) for the
preview artifact of the phase. Fonts are inside the page; nothing is requested from outside. `npm run check` = types, tests, the
package check, the build and `tools/measure.mjs` (draw calls ≤ 120, titles over the globe ≤ 15 %, page ≤ 2.5 MB, no outside
request, no page error; the frame time is printed but only true on a real device).

**The lock, wider.** `tools/lock_site.js` now walks `docs/` and locks every `.html` it finds (one salt and key a deploy, an IV a page;
`site.bin` beside each `index.html`), so the film is closed with the atlas and a page added later is closed without being listed.
Checked end to end on a copy with a throwaway password: a wrong password is refused, the right one opens the atlas, and the remembered
key opens the film without a second prompt.


## 31. v39: ChronoGlobe, Phase 2 — the cartridge, the dual scroll and the synchrony grid (30 November – 1 December 2026)

The owner's blueprint v3.0, steps 1–2. `chrono/AUDIT.md` (in Russian) is the audit: what of Phase 1 was engine and what was content,
the five gaps against the blueprint and how each was closed, where we depart from it (no React, no network duels or audio yet; how
to read the 85 % rule with an open drawer) and the map of the next phases.

**The cartridge.** Schema 2.0 (`SynchronyCartridge`, `chrono/src/types/chronoglobe.ts`): a library of typed sources (`sources`, eight
kinds: the blueprint's five plus a literary work, a state standard and a map dataset), a `Provenance {sourceId, citationDetail,
certainty}` on every scene, line, strength point, weather record, grid node and artwork, unfolded by `ix.provenance()` into the
blueprint's four fields; `regions` (where each stands in each chapter, the chapters it is active in); `synchrony` — nodes of time ×
region × lens with a kind (official, witness, reflection, context), a form, a headline, a commentary, a verbatim excerpt with its
edition and page (a foreign one with the editors' translation); `artworks` as museum records. The engine names no era: the counter's
label, the winter colour of a retreat, the calendar and the notes on the map come from the cartridge; `chrono/src/data/eras/index.ts`
lists the cartridges, and a test plays a tiny cartridge of another era through the release check. `tools/migrate_era_v2.py` is the
one-off migration of the 1.0 package.

**The check.** `checkEra(pkg, {release})` (`core/validate.ts`): zero Wikipedia (`core/whitelist.ts`: a banned host or a wiki named in a
title is an error in any build; a host on neither list is a warning in a draft and an error in a release; every trusted host is
signed with who stands behind it); the kind of evidence must fit the kind of source; the rule of three per active region and chapter
(a document, a witness, a reflection — a gap is a warning in a draft, an error in a release); a date is a span (a year or a month
counts whole); `later` marks a text written after the events, and the card says so («записано позже», or «позже: 1836 г.»).

**The grid of 1812 (v39).** Researchers' finds (`data/research/v39/raw/sources_*.json`: the words, the edition, the page read) → an
independent second reading of every item on the same page (`raw/verify_*.json`) → the editor's decisions
(`data/research/v39/editorial/part*.py`, built into `editorial_1812.json`: one library record an edition, the lens, the form, a
headline of at most 70 characters and a commentary of at most 260, the editors' translation, what is left out and why; a cut may
shorten a find, never reword it — `tools/curate_synchrony_1812.py` checks the cut against both readings) → `synchrony_1812.json` →
`tools/gen_synchrony_1812.py` → the cartridge, with the coverage table printed. Only what the second reading confirmed goes in: 96 of
101 finds (one stanza could not be read a second time; four left out by the editor). The captions of the film were checked against
authorities (`raw/claims_checked.json`, applied by `tools/apply_claims_1812.py`): the hour of Borodino is «about six», not 5:30; the
manifesto of 25 December was given at Vilna; the village is Studyanka; unsourced weather lines were removed (only Minard's
temperatures remain). The curriculum research (`raw/curriculum*.json`): the federal programme, the ИКС and FIPI's codifiers; the
textbook's table of contents could not be read from an official copy, so `textbookRefs` stay `verified: false`.

**The two scrolls.** Track A: `core/scroll.ts` maps the scroll to `t` (a scene's hold takes 16 % of its scroll; a stroke that stops
rests on the nearer scene, forward after a fifth of the way), `ui/scroll.ts` reads the wheel (360 px a scene; ctrl + wheel zooms) and
a vertical swipe on the globe (a horizontal one turns it); `Clock.glideTo` carries the film to the resting scene. Track B:
`ui/inspector.ts` — «В это же время», a panel on the right of a wide screen and a sheet on a phone, lens tabs with counts, region
chips, cards in date order with the parchment excerpt, the unfolded citation and its V/S mark, «На глобусе» to look at the place;
the exam tab shows the chapter's dates, terms, programme lines and FIPI codes. Region pins on the globe (`globe/pins.ts`) open the
inspector at that region; pins that would overlap are stacked. A scene may name a pull quote (`pullQuoteNodeId`, at most 170
characters): its words come up one by one through the first half of the hold, verse keeps its lines, a touch opens its card.

## 32. v40: ChronoGlobe — the depth of the epoch (1 December 2026)

The owner asked for the ground: to follow the armies down from the strategy to the tactics, to see where Napoleon, Kutuzov and the
generals were, the guns, the horse, the uniforms, and to compare them — at the level of a specialist's study — and called the old
«В это же время» drawer a dead end. Schema 2.1 (additive, approved with the request) carries it; `chrono/AUDIT.md` §9 has the
record of what is in and what is missing.

**The reading room** (`ui/room.ts`) replaces the inspector and the sources list. One panel (a sheet on a phone) with a history of
its own (`go`, `back`, deep links `#p-…`, `#u-…`, `#w-…`): the day (what the grid, the people and the fights say of the film's
date), a person (dossier, posts with dates, his road with every stop sourced; «Следовать за ним», «Весь путь на глобусе»), a unit
(commanders by date, strength by every source as bars never added up, composition, uniforms, its column), a weapon (drawn to its
recorded dimensions by `ui/drawings.ts`; two side by side at one scale), a uniform (a plate drawn from the words of its source:
`UniformDrawing` colours are `#rrggbb` only where the source names the colour, `unknown` is hatched, two colours split), a
battle, an event, and the indexes. Every row opens a further page; nothing is a dead end.

**The heights** (`ui/altimeter.ts`, `globe/stage.ts`). The stage gained a director: a pose chosen by the viewer — a level (theatre
620 km, pitch 50; ground 170 km, pitch 69), a followed person (`ix.personAt(id, day)`) or column (`headAt(track, day)`), looking ahead
along the road — reached on the same damped spring as before, rising over a long way; it hands the camera back to the film when
released and rests (stops drawing) once arrived. Columns of single units (`Track.operational`) come up below 1,800 km and are drawn
only while their unit marches; the whole army's ribbon steps back behind them.

**The battlefield** (`globe/field.ts`, `ui/fieldbar.ts`). A plan laid on the ground, drawn as SVG over the canvas and projected
through the camera point by point every frame it changes: the sheet, a grid of kilometres, the scale and the north on its own
edges, the places (villages as clusters of houses, works turned toward the enemy — the way from the defenders' first places to the
attackers'), units as blocks in their side's colour with the sign of the arm, crowded blocks moved apart on hairlines, names set
where they collide with nothing, the road each unit came by, an arrow to its next place, the commanders' posts. A unit appears at
the hour a source first puts it on the field and pales when no source has placed it for half a day. The hours: phases ordered on a
clock, the time shown in the source's own words (`timeLabel`) where it gives no hour. The panel stands left on a wide screen and at
the foot of a narrow one; the plan takes the rest (`Stage.setFieldInset`).

**The research** (`data/research/v40/`). Four researchers under `RULES.md` (people, forces, battles, material, then a round for the
Russian material) wrote raw records; `tools/gen_depth_1812.py` reads them with the editor's table (`editorial.py`) and writes the
generated files: a library deduplicated by author and title, hosts judged against the whitelist (new trusted hosts are signed in
`core/whitelist.ts`; a mirror of a library keeps the edition and loses the link), working notes screened out of the text, dates in
both styles, times parsed into a clock and the source's words, a battle's sheet centred on the fighting. The release check stops on
the same 29 items as in v39; the depth adds none.

## 33. v41: ChronoGlobe — the plan of the real-scale field and the soldiers' engine (1 December 2026)

The owner judged the depth of v40 too schematic: he wants the field itself at 1:1 — relief, men who march and run, a camera
that goes down to the ranks, real time, the whole synchrony — at the level of a documentary, explored for hours, and ready to be
opened from Subhasta's Then mode. The plan is a Claude doc (link in STATE.md): nine milestones with gates (M0 data and schema
2.2, M1 the land, M2 the soldiers, M3 the order of battle and the anchor points, M4 the choreography, M5 the camera, M6 people
and synchrony, M7 inside Subhasta, M8 the whole day and the other battles).

**The soldiers' engine** (`chrono/src/field3d/`). `geometry.ts` builds the figures in code — no borrowed model, no licence: a
foot soldier (two levels of detail, a kiver, a shako, a bearskin, a bicorne or a helmet), a horse with its rider (sabre or
lance, a cuirass where the plate names one), a gun with its wheels; every vertex carries a BONE (the joint it turns about) and
a PART (the column of a palette row). `crowd.ts`: each unit is one row of a float texture (place, facing, formation and the one
it is changing into with the blend, gait, distance walked, strength left, time of the last volley); each figure is an instance
that knows only its unit and its index. The vertex shader works out the rest: the man's place in a line, an attack column, a
square (faces turned out), open order or round his gun; the ground's height under him; the legs in step (the phase is the
unit's distance walked over the pace); the musket on the shoulder, levelled, raised to fire, being loaded or ordered; the flash;
the horse's walk, trot and gallop by the leg phases of each gait; the gun's recoil and the wheels' turn. Three levels of detail
by distance (full figure, simple figure, a block on the ground), refilled only when a unit changes level. The palette is a
texture of 16 parts a row: a colour no source names has alpha 0 and is drawn as an uncoloured engraving (hatching that fades
to an even grey with distance). `smoke.ts`: a cloud is born at a known time and place, and every puff's position, size and
opacity is a function of its age — no state from frame to frame. `bench.ts`: the drill ground at 1:1 (`#bench`).

**Data access.** The workspace reaches only GitHub and the package registries; the DEM (Copernicus GLO-30 or SRTM), the old
maps and the museum portraits need the owner's computer linked to the session, or the files attached.

## 34. v42: ChronoGlobe — the ground of Borodino at 1:1 (2 December 2026)

The owner downloaded the Copernicus DEM tile N55 E035 and attached it; the relief of the field is in. It is milestone M1 of the
plan (the land), begun: the measured shape of the land, not yet its cover.

**From the surface to the ground** (`tools/terrain_borodino.py`, numpy only; the tile is not kept in the repository — its address
and sha256 are in the tool). The tile is read by its own TIFF reader (deflate with the floating-point predictor), checked
against the sha256, and cut to a 14 × 14 km square round the middle of the battle sheet (535 × 455 points, ≈26 × 31 m apart).
Copernicus is a surface model: crowns in woods, roofs in villages. The cover is found where the surface stands more than 4.5 m
over a surface fitted to the open ground around it (open ground is first taken where the surface is smooth — the spread of its
curvature over ~100 m, which a valley does not raise and crowns do — then everywhere away from the first guess); narrow tree
rows in ravines by a second test (textured and 5 m over the lowest point within ~60 m). At every edge of a wide patch the
crown step is measured: the open ground outside is carried across the edge in a straight line (so a slope does not bias it),
and the step (median 13.4 m, 12,700 samples) is spread inside the patch smoothly; ground = surface − step, the crowns' own ups
and downs smoothed away; narrow strips and the edge band are filled from the ground around; no land is left under the
reservoir's level. The reservoir (1960) is found as large dead-flat water and flagged. Watercourses: depressions filled
(priority flood), each point drains to its steepest neighbour, catchments counted; lines from 0.4 km² are traced into
polylines with a size class. Out: heights (uint16, centimetres above 150 m) and a byte of marks per point (cover taken off, edge
band, water, watercourse and its class), both as base64 in one JSON file; the polylines; and a manifest (`chrono/src/data/eras/1812/grounds.generated.json`: the
grid and its place, the method, the statistics, the licence notice, the sha256 of every file). The same tile gives the same
bytes; the tests check the files against the manifest.

**The ground on the page** (`chrono/src/field3d/ground.ts`, `view.ts`). One frame for the field: x east, z south, y up, metres
from the manifest's origin, the land dropping by d²/2R with the earth's curve. The land is one mesh with a vertex on every
grid point; between four points it is two triangles split on the same diagonal in the mesh, in the figures' shader (`ground()`
now reads the heights point by point) and in `heightAt()` on the CPU — so feet, the foot of a sign and the surface drawn are
one surface (tested). The land's own shadows: a pass bakes, for every grid point, whether the land between it and the sun hides
it (a march along the ray with a soft edge for the sun's disc), redone only when the sun has moved; the figures read the same
map. The light is the sun of the hour from the battle's own clock; the land is lit against what the sun gives flat open ground
at that hour (the eye adapts to the low sun, the relief keeps its light and shade). The ground is one even late-summer colour
with a fine grain near the eye, lines of equal height every 2.5 m (firmer every 10 m), the watercourses as ink-blue ribbons,
the reservoir hatched; where the heights are an estimate the page tints them on request. The edge of the measured square is cut
like a museum relief model.

**Same panel, same hours.** «План / Земля 1:1» on the field bar: the plan on the globe or the ground at 1:1, under one bar of
hours. Both read the units by one rule (`core/battle.ts`, used by the plan too): a unit appears at its first record, goes in a
straight line between records, stays at its last and pales after half a day. On the ground a unit is a sign on a pole (the
plan's sign: side colour, arm), with its road dashed on the ground and an arrow to its next place; places and the
headquarters by their records; picking one shows its record and source and, when the record says the place is rough, its
circle on the ground (±1 km for the reference points). The sign is not a formation or a strength: the records give neither.
The camera: over the field (orbit, pan, zoom, keys), or at a man's height (walk, look about, run with Shift), with views made
from the records — every earthwork, every headquarters — facing the other side (its headquarters where a record names one);
every change of view runs on a damped spring. The globe's renderer draws the ground (one WebGL context); the globe waits.

**The scale battalion.** Five hundred men in three ranks (front ≈ 103 m), by the soldiers' engine, standing behind the earthwork
nearest the battle's centre and facing the other side; it can be set down anywhere, formed in line, column or square (the
engine's blend), marched out and back, and stood beside. It is said on the page to be a scale, not a unit of the battle; its
cloth is uncoloured (hatched).

**Budgets.** The ground: 7 draw calls (sky, land, sides, watercourses, roads, figures) plus the shadow pass; ≈0.8 M triangles; its
files (1.0 MB as base64 JSON, 0.5 MB gzipped; an artifact serves no .bin) are read only when it opens. The film is unchanged (91 draw calls, page 1.9 MB). `tools/measure.mjs` now opens the
ground and counts its calls from every view.

**Not yet, and said so on the page:** the cover of 1812 (fields, woods, villages, roads — an old map); strengths and formations
of the units (the order of battle, M3); the places of villages and works are still reference points (±1 km); the weather of the
day is not in the records (the sky is a clear default). The schema is untouched: the ground's manifest lies beside the cartridge
(`GROUNDS` in `chrono/src/data/eras/index.ts`) until the owner decides on schema 2.2.

## 35. v43: ChronoGlobe — schema 2.2: the evidence label and the air of the battle (2 December 2026)

The owner set the evidence rule (CLAUDE.md, decisions of 2 December): a detail without full certainty stays on the screen, with a
label — documented, mentioned, or our reconstruction — and the list of places it is read. Schema 2.2 carries it and the first
thing that needs it: the air of a battle by the hour.

**Schema 2.2** (`chrono/src/types/chronoglobe.ts`, mirrored in `core/validate.ts`; the 1812 cartridge is 2.2; 2.0 and 2.1 still
load). `Evidence = 'documented' | 'mentioned' | 'reconstruction'`, optional on a field feature, a phase, a unit's position and a
headquarters record, and required on `AtmosphereSpan`: a kind (fog, haze, smoke, rain), where (the valleys or the whole field),
a day and the hours the sources find it at full strength, the minutes it takes to come and to go (`timing` says on the screen how
the hours were read and what is assumed), how thick, a line of text, and every source that speaks of it. The check refuses a
label other than «reconstruction» without a source, and a span that ends before it begins.

**The register** (`data/research/v43/weather_borodino.json`) is what was read: the morning fog of 26 August is in Kutuzov's report
of 27 August («пользуясь туманом, в 4 часа с рассветом», «Бородино. Документы, письма, воспоминания», 1962, № 89, p. 101), in the
army's official news (№ 99, p. 112) and in Ermolov's and Löwenstern's memoirs (pp. 352, 361) — documented; the evening mist of fog
and powder smoke in Löwenstern and Radozhitsky (pp. 368, 388) — documented; the smoke that hid the sun in Radozhitsky and Tolstoy
— mentioned; rain on the evening of the 26th only in Tolstoy (PSS t. 11, p. 263) — mentioned; rain in the night after Shevardino
in Maevsky (p. 370) — mentioned; wind in no source — calm, as a reconstruction. Every quotation was checked against the page
image of the scan. `tools/gen_depth_1812.py` turns the register and the editor's hours into the battle's `atmosphere`.

**The air on the ground** (`core/air.ts`, `field3d/common.ts` `AIR_GLSL`). `airAt(battle, minute)` — a pure function of the clock:
each span at full strength between its hours, rising and falling on a smooth curve. A radiation fog pools in the valleys and
leaves the heights: its floor under every point is the lowest ground within 1.1 km, smoothed (`poolFloor`, a half-float texture
and a CPU copy); the fog is even up to 12 m over that floor and thins above its top within a few metres, so a man on a kurgan
stands above it; the evening haze and the day's smoke thin exponentially with height over the field's lowest ground. One shader
chunk gives the optical depth between the eye and a point in closed form (no ray marching, one texture read) and is used by the
land, the figures, the far blocks and the lines, so a man, the ground under him and the brook beside him sink into the same fog.
Its colour is the hour's horizon lightened (before sunrise grey-blue), with the low sun glowing through it on the sun's side; the
sky goes to the fog's white when the eye stands in it. The card's «Воздух этого часа» lists what is in the air, each with its
label and, opened, the hours as read and the sources with their words and page («Подтверждений нет, кроме: …» for a mention).

**Budgets.** No draw call added (the ground stays at 8 with the shadow pass); one texture read per pixel; the floor is computed
once on opening (about a tenth of a second).


## 36. v44: ChronoGlobe — the living field of Borodino (4 December 2026)

The owner looked at the ground at a man's height and found it empty: a beige plain, flags on poles, nobody moving, no smoke. This
round makes the ground a place to stand in, and keeps every invented detail labelled.

**The frame** (`field3d/post.ts`). The scene is drawn into a half-float target (MSAA ×4), a bright pass and two blurs give the glow
above white (flashes, the low sun in smoke), the last pass takes the field's display values back to linear light, exposes them
through a filmic curve (ACES, Narkowicz's fit), warms highlights and cools shadows a little, darkens the corners and lays a grain
seeded by the battle's time (a still is the same frame each time). The resolution follows the frame's cost (0.6–1 of the screen).
Draw calls are now counted across the passes (`renderer.info.autoReset` off during the ground's frame).

**The land of 1812, a labelled reconstruction** (`field3d/cover.ts`, terrain shader in `ground.ts`). Until the plans of Labaume
(1814) and Neelov (1839) are tied to the relief (milestone M1), the cover is drawn by rules the card states: woods where the radar
survey finds a canopy today, in patches of a hectare or more, never at the works or in the villages; meadows on the valley floors
(where the morning fog pools, `core/air.ts`) and along the brooks; shrub on the ravines' steep sides; yards round the villages;
arable elsewhere — the three fields in strips (rye reaped to stubble, the winter field ploughed and sown, oats being cut), with balks
between strips and wider ones between fields, field edges wandering (a warped cell pattern). Shares on the measured land are printed
in the card. Contour lines are off by default. Far woods raise their canopy (18 m) in the land's vertex shader; near the eye the
trees stand as trees.

**Woods and grass** (`field3d/trees.ts`). Trees within 1.1 km of the eye: one quad each turned to the eye, the crown drawn in the
fragment shader by kind (spruce, pine, birch, aspen, oak, bush; shares of a mixed wood of the Moscow–Smolensk border, yellowing birches
of early September), placed from each grid cell's own number so a tree never moves. Grass: a square of stalks round the eye snapped
to the land's grid (stubble, standing oats to the knee, aftergrass, a few shoots on the ploughed field, long grass on the balks),
swaying with the battle's time. Two draw calls.

**The armies** (`field3d/army.ts`; pace in `core/battle.ts`). Every unit of the records stands as battalions in two lines (cavalry
squadrons, cossack sotnias in open order) with batteries ahead (a defending unit's batteries go into the earthwork within 600 m). The
strength is the unit's own record in `forces` at the battle (date within three days; the research links battle units to their force
records by `unitId`, already in the schema); where there is none, a stated scheme by level (corps 16 battalions of 500, division 8).
The pace between records is now the drill's, in both the plan and the ground: an attack waits, marches at 1.05 m/s and runs the last
120 m (cavalry 1.8 m/s, the last 200 m at the gallop), arriving at the record's time; other moves set off at once and halt. Engaged
first lines fire by battalion every 24 s, batteries every 40 s; each volley and shot leaves its smoke (calm air: the records give no
wind). The uniform is the cartridge's plate of the same side and arm as a sample (named in the unit's card); where there is no
plate, the cloth stays uncoloured. Figures: four kinds of detail with budgets a frame (full ≤110 m, simplified ≤320 m, a sprite —
one quad drawn in the fragment shader, never under 1.5 px — to 2.8 km, the unit's block beyond).

**Earthworks** (`field3d/works.ts`): the flèches (three), the lunette of the Kurgan battery and the Shevardino redoubt at the
cartridge's points, turned to the enemy; rampart 2.2 m, ditch before it; outlines after the field-fortification drill, said so.
Houses and the church are written but not drawn: the cartridge has no field for buildings, and Semenovskoye was dismantled before the
battle (mentioned, «Бородино» 1962, p. 370) — drawing houses would contradict it. Proposed for the owner: a schema field for what
stood in a village.

**Clock and narrator.** The ground runs its own clock in seconds at ×1 (or ×10, ×60, paused); a new minute moves the page's bar.
`field3d/narrator.ts` reads each phase aloud when the clock reaches it, with a caption; recordings by `tools/narrate.py`: Russian —
the cartridge's phase text read by RHVoice «Aleksandr HQ» (CC BY-SA 4.0), English — the editors' translation
(`data/research/v44/narration_borodino.json`) read by Kokoro-82M «bm_george» (Apache-2.0). `docs/audio/borodino/` with its
LICENSE.txt; the page finds them through `window.__CHRONO_AUDIO`. «Кадр» (key H) hides the panels and keeps the clock.

Checks: 58 tests; ground at 1:1 16 draw calls, 1.6 M triangles in its heaviest preset view (up to ~3 M in a dense close view);
page 1944 KB.

## 37. v45: ChronoGlobe — the plan of 1839 on the relief: woods, roads, villages of Borodino (4 December 2026)

Milestone M1 begun with the more exact of the two plans: N. D. Neelov, «План Бородинскаго сраженія» (1839), the Library of
Congress copy on archive.org (sheet 0143; address and SHA-256 in `data/research/v44/neelov_1839.json`; the scan stays out of git).

**The tie** (`tools/plans_1812.py`, record in the research file). The cartridge's places are «справочное значение» (±1 km) and
cannot tie a plan. The plan's hilltops can: its hachures run radially from each top, so a structure-tensor score finds the
tops on the sheet (60), and they are matched to the measured ground's local maxima (378). Hilltops alone admit several fits;
the plan's own north (up) and scale bar (1 verst = 263.5 px → 4.03 m/px) choose one: scale 3.97 m/px, turn 0.9°, 11 pairs,
RMS 68 m; the church of Borodino on the plan falls 68 m from the gazetteer point of the village. The streams of the relief
overlaid on the sheet follow the plan's Kolocha and its brooks.

**What is read off the sheet.** Woods: dense, curly ink (the engraved crowns) — not the parallel hachures, not text — kept where
the patch is blobby; 2.6 % of the land the plan covers (the French survey of 1812, by Paramonova and Aleksandrovsky 2023,
pp. 97–98: timber 5.5 %, other wood and shrub 35.4 %). Roads: the New and Old Smolensk roads, traced on a 100 px grid. Villages:
Borodino with its church, Gorki, Utitsa. Output: `docs/img/relief/field/borodino-plan1812.json` (30 KB: map frame and holes in
latitude/longitude, woods as sparse grid cells, roads, villages, tie).

**On the ground** (`field3d/plan1812.ts`, `cover.ts`, `works.ts`). Inside the plan's frame its woods are the tall woods; what
today's canopy covers besides is drawn as shrub and young growth (thickets of birch and aspen), floodplains excepted; outside the
frame the earlier reconstruction stays. Roads are packed earth with ruts; Borodino's church stands at the plan's sign, apse to the
east; houses in two rows along the road (their number a scheme). Fields are now long furlongs that follow the land, not cells.
Shares on the plan's land: tall wood 2.4 %, shrub and young growth 43 %, meadows 3 % (under the survey's 15.7 %: the plan's meadow
signs are not read yet), yards 0.8 %. The card names the plan, the copy, the tie and its error.

Open: Labaume's plan (1814) tied the same way for a second document (woods on both → «подтверждено»); the plan's meadows; the
works' and the units' places from the plan (the plan draws the dispositions of 25 August).

## 38. v46: ChronoGlobe — the Russian infantry's colours, the Kurgan and Utitsa from the plan, quality tiers (4 December 2026)

- **Colours.** Plate `ru-grenadier-1807` (`data/research/v40/raw/material_ru.json`) from Viskovatov, *Историческое описание одежды и
  вооружения российских войск*, 2nd ed., part 10 (1900), archive.org `istoricheskoeopisanieodezhdyivooruzhenij12`, flag V: dark-green
  coat with red lining and brass buttons (p. 196), white cloth trousers, Flemish linen in summer (p. 197), red collars and cuffs by the
  decree of 1 Nov 1807 (p. 209), brass grenade on the kiver (p. 211). The kiver's colour is not named there and stays unknown.
  `army.ts` dresses all Russian foot in it (the only Russian infantry plate); the unit card already says the plate is a pattern, not
  that unit's own dress.
- **Places from the plan.** `kurgan-battery` → the hilltop the tie matched on Neelov's plan (moved 402 m), `utitsa` → the plan's
  village (770 m); 15 units anchored on them move with them, their `coord_source` now «по плану Неелова 1839 г., ±68 м».
- **Plan reading.** A hilltop's hachures meet from all sides — dense ink without a grain, which the wood test took for crowns (41 grid
  cells of «wood» on the Kurgan). `tools/plans_1812.py` now reads no wood within 40 px (≈ 160 m) of a hilltop found by the star
  detector; wood on the covered land 2.65 % → 2.4 %.
- **Units at works.** A defending unit whose place is the work itself stands behind the parapet (foot 140 m, horse 260 m back), not
  across it (`army.ts`, a scheme).
- **Quality.** `crowd.budget` (near/mid/far LOD budgets), `Trees.setRadius`, `Grass.setShare`, `FieldView.setQuality`: «авто» (high on
  a desk, light on a touch screen), «высокое», «среднее», «лёгкое»; kept in `localStorage` (`cg-ground-quality`), hidden in the frame
  mode. The projector in a classroom is the teacher's computer (high); pupils' tablets take «лёгкое».
- Open: the flèches, the Shevardino redoubt and Semenovskoye are still reference values (±1 km) — Neelov's sheet does not draw the
  flèches, so they wait for Labaume's plan; the plan's sparse tree tufts are not read yet (its woods are under-counted).

## 39. v46.1: the terminal hands Borodino to ChronoGlobe; the lock's service worker hardened (4 December 2026)

- `src/field.js`: `FLD_CHRONO` names the battles ChronoGlobe has on measured ground (`borodino → chrono/#ground-borodino`);
  `fldOpen` goes there unless `{scheme:true}` or inside an artifact (no `chrono/` beside the page). `src/russia.js` labels the
  time-machine chips «земля 1:1» or «схема». `test.js` opens the scheme explicitly and checks the handoff.
- ChronoGlobe on the site (`…/chrono/`): «← Subhasta» in the top bar, in place of the word «Эпоха» (the titles budget holds).
- `tools/lock_site.js` → `sw.js`: the key stays in the worker until it expires (`?lock` and a failed page clear it); an IndexedDB
  read is given up after 2.5 s, retried after `indexedDB.databases()`, then asked of an open page (each opened page carries a
  small answering script); files are fetched whole by their own address (not by replaying the page's request); a range request
  (audio, video) is answered with 206 from the opened file, the last six such files kept opened.

## 40. v47: the Kurgan lunette to its documented measures (4 December 2026)

- `field3d/works.ts`: the lunette (the `battery` kind) — faces 72 m meeting at 120° (reconstruction), flanks 19 m, a double log
  palisade across the gorge (two rows, 2.6 m), after Paramonova & Aleksandrovsky 2023, p. 132.
- `field3d/army.ts`: a battery that stands in a work at the battle (defending within 600 m of one) keeps 5.5 m a gun; in a lunette
  the batteries take its two faces, 6 m inside, each turned square to its face (±30° from the work's front).
- The ground's card: a line on the works (what is documented, what is the scheme) and the cover note brought up to date (Neelov
  tied; Labaume not yet).

## 41. v48: works from their records' outlines; the French survey's woods (4 December 2026)

- Cartridge: a work's outline is its `FieldFeature.line` (no schema change); `placed` (≤ 200 characters) says its measures and
  what is reconstruction; `evidence` now reaches the generated feature (`tools/gen_depth_1812.py`) and the place card.
- `field3d/works.ts`: `Work.trace` / `Work.palisade`; `raise()` builds the rampart along the outline with mitred corners, an
  11-point section (rounded crest, ditch band) and closed ends; a palisade across an open work's gorge when `placed` says
  «палисад». The default shapes stay for works without an outline.
- `field3d/army.ts`: `faceOf()` seats the k-th battery of a work at the middle of its k-th longest face, 6 m inside, square to it.
- `tools/survey_1812.py`: fig. 90 of the 2023 study (rendered from the book's PDF, kept out of the repository) → its woods on the
  ground's grid (`survey` in borodino-plan1812.json; `tools/plans_1812.py` keeps it). `field3d/plan1812.ts` reads it;
  `field3d/cover.ts` takes wood where either document draws it and counts the woods on both, on one (`Cover.woodEvidence`).


## 42. v49–v50: the classroom screen, live fire, the cavalry's gaits, the literary track (6 December 2026)

- `ui/fold.ts` — `foldable(panel, {key, label, host, edge})`: a × folds a panel into an edge tab; the choice is kept in
  localStorage under `cg-fold-<key>` inside try/catch (a private window simply starts open). The film's lesson (`setLesson` in
  `main.ts`) toggles `.cg-lesson` on the shell, caps the globe's names (figures: rank 0 only, at most two; labels: five less the
  figures), re-measures their boxes, and tells the ground (`FieldView.setLesson`).
- `field3d/fire.ts` — `Fire.update(sec, shots, pxPerUnit)`: `Army.update` fills `army.shots` gun by gun (seed `seedOf(row, m)` as a
  32-bit float, offset `hash11(seed·2.3)·3 s`, the muzzle 1.55 m ahead and 1.05 m up as in the gun's model); a path (arcs between
  grazes) is computed once per shot and kept while the shot is followed (7 s). One LineSegments (the streaks) and one Points (clods,
  spray, dust; size in metres over distance, fogged like the smoke) — two draw calls. The smoke of a gun is now emitted per gun at
  its own moment.
- `core/battle.ts` — `paceAlong(…, horse, attack)` splits the run-in into walk/trot/gallop/charge legs; `UnitAt.gait` carries the
  horse's gait to `army.ts`, which sets the crowd's gait (`march`/`quick`/`charge`) and stride.
- Schema 2.2, `TacticalBattle.literature: LiteraryLine[]` (`from`, `to`, `text` as printed, `author`, `work`, `year`, `timing`,
  `provenance`): built by `tools/gen_depth_1812.py` from `data/research/v49/literature_borodino.json` (V and S only); the ground draws
  the stanza in force as a captioned figure (opacity by the minute: five minutes in and out) and, in the lesson, as the lesson's line.


## 43. v52: one terrain library for every ground; Smolensk from its plans; Moscow's fire by the day (6 December 2026)

- `tools/terrain_dem.py`: `read_geotiff()` — TIFF/BigTIFF, either byte order, strips or tiles, none/LZW/deflate, predictors 1–3,
  float or integer samples; the grid's points from ModelPixelScale, ModelTiepoint and the raster type (pixel-is-area moved half a step);
  `cut_box()` by BBOX; `build(cfg)` runs `terrain_borodino.py`'s own `water`, `cover`, `take_off`, `streams`, `trace` (loaded from the
  file), a through-river as the least-cost way between two edges (`river_way`, `river_band`), writes `<id>-ground.json`,
  `<id>-streams.json` and merges its manifest entry (Borodino first; `terrain_borodino.py` merges too). Checked on the N55 E035 tile:
  the whole tile and cut-outs in four TIFF flavours give Borodino's sha256 for heights, marks and files.
- `tools/gen_depth_1812.py`: a v52 register with `plans`, `tie` and `battle` (features, units, phases, hq, strengths, losses, air in plan
  pixels with sources) becomes a `TacticalBattle` through the tie and replaces the v40 record of the same id.
- `tools/gen_lessons_1812.py`: reads `v52/moscow_1812.json` (fire records, their editions, a route lesson) after v51.
- `globe/field.ts`: a `town` feature drawn by its outline is a wall (dark line with crenellation dashes).

## 44. The battle's film on the ground and the doors into the film (6 December 2026)

The owner, 6 December: «Непонятно, где у нас дремлет весь наш функционал… где всё наше кино… мы сначала попадаем на улицы,
смотрим, что там происходит в этот конкретный момент.» The ground at 1:1 now plays its battle as a film, and the globe says on
its first screen that the page is a film.

- `field3d/cut.ts` — the cutting list, made once from the package: a scene for every phase of `battle.phases`, in the order of
  their hours. A phase's place is the heaviest cluster of what it names (a place or a commander in its title weighs most; a
  place early in its text more than one named in passing; a headquarters only while it stands; else the units recorded at its
  hour). Names are matched in any case by `namePattern` (a stem and an ending that begins with a vowel: «Утица» finds «Утицу»,
  not «Утицкого»). An attack a record ends in (`paceAlong` of core/battle.ts) goes to the phase that names its unit or a place
  by its end, at or before its arrival; that scene opens ten minutes before the arrival. Shots: the wide view of the place
  (the invader crossing the frame left to right: the axis from the two armies' middles), a man's eye at the unit the attack
  comes at (inside its work behind the face that looks at the enemy, over its guns' crews; else behind its first line), the
  track behind one column of the first line or beside a squadron (`slots`: the parts' `ox` from army.ts), the headquarters
  (the post on the top of its rise, out of the trees by it, at the lowest of 6/14/22/32 m that sees the place over the relief
  and the drawn trees — a post that sees nothing gives no shot). Two nights between phases (5–7 September, 20:30–00:45) are
  crossed in the dark (3.6 s). Seconds a scene: the reading of its title and text at ~16 characters a second (6.5–15 s), a
  track 12–13 s, a flight's own time added where it is long. The pace is a table of seconds a minute (0.1 min), smoothed in
  the log where shots meet; the night runs 1/0.3 faster (the sun 12° under the horizon); a track spends 70 % of its seconds
  on the last run or the charge (×6–×12 there, ×100–×700 over quiet hours). Flights: `damp` (the critically damped step with
  a cubic that lands it at rest), the eye on a Bézier that rises with the distance; 1.8–5 s. The eye is kept over the ground
  by a soft floor: 1.2 m, 3.7 m within 10 m of a rampart's trace, 8.5 m over a village's street, 30 m by a church, over the
  heads of any body of men (`bodiesOf`: the crowd's rows as boxes by formation).
- `field3d/director.ts` — the runtime: «фильм» in the ground's bar of time (`.cg-g-film`) or `FieldView.setFilm(true, 'start')`;
  `steer()` takes the director's pose while it directs and `rate(m)` while the clock runs (pause, space, the remote work as
  before). A jump of the clock is eased in over 0.9 s, then the frame is the minute's own. A drag, the wheel or the walking keys
  take the camera (the film waits, paused; ▶ gives it back). Two black bands, the hour and the shot in the corner, one line of
  the story (the phase's title and text, its hour as the source says it, the source), the run of the film with a tick a
  phase. The narrator reads the scene on the screen (`Narrator.film`). Paused: «В это же время» on the battle's day.
- Globe: `ui/entry.ts` — «Смотреть фильм» under the chapter's title at the film's beginning and end (flies to t = 0 and plays);
  in a chapter whose battle has a measured ground, «На землю 1:1 — фильм боя» (`#film-<battle>` does the same from a link).
  `tools/measure.mjs` counts the doors in the titles' share.
- The room's day follows the battle's clock (main.ts `syncDay`); `Room` reads the date as the day's whole part (it read the
  next date for afternoon hours) and redraws the day page when the date changes. `Trees` lists its trees by 140 m squares of
  the eye's place, not by where the eye last stopped. The permanent link is rewritten at most twice a second.
- Checks: 68 tests (6 new: the cut covers every phase in order, the camera is a function of the minute, never under the floor,
  no jump frame by frame at the film's pace, the damped curve at rest at both ends). Page 2078 KB; ground frames in the film
  16–24 draw calls. Open: a frame reached by a jump can differ in a few pixels from the played one where a battalion sits at
  the crowd's level-of-detail threshold (crowd.ts keeps the detail a unit had on the way in).

## 45. v53: the live army — drill stages, walked formations, rounded figures, the fallen (6–7 December 2026)

- `chrono/src/core/battle.ts` — `DRILL`, `legPlan`, `paceAlong`: a leg between two records is cut into stages; `unitsAt` gives the
  stage, the metres walked and the gait. Arrival at a record's minute is unchanged.
- `chrono/src/field3d/crowd.ts` — one float-texture row a unit (8 texels), one instance a man. The vertex shaders find each man's
  place (`slot`, an officer's `oslot`), walk him from the old formation to the new, solve his legs (`ik2`, `foot`), carry the
  musket or the sword, move the horse by its gait. Detail by distance to the unit's nearest man, within budgets (hero 450, near
  1600, mid 6000, sprites 160 000, then blocks), chosen afresh every frame. `roomFor()` works round three.js caching an instanced
  geometry's largest count.
- `chrono/src/field3d/drill.ts` — the same places on the CPU (`slotOf`), for the fallen and for inspection. Keep it in step with `slot()`.
- `chrono/src/field3d/losses.ts` — exposure by the minute → fall times per part, under the side's ceiling.
- `chrono/src/field3d/army.ts` — plans, poses by stage, skirmishers, volleys and guns, `ARMY_NOTES`, `ledgerNotes()`, `inspect()`.
- `chrono/src/field3d/geometry.ts` — `Builder` and the exported part builders (`manLegs`, `manTrunk`, `manArms`, `manHead`,
  `headgear`, `musket`, `sword`, `officer`, `horseBody`, `rider`, `gun`); palette parts `P` (20 columns).
- `chrono/src/field3d/view.ts` — hooks only: the card's notes, trails by the minute, quality budgets, `.cg-g-inspect` on pause.
- `chrono/tools/measure.mjs` — the row «the ground: a second jumped to = played to».

## 45. v53: the men themselves — looks from the sources, figures at the headquarters, medallions and the person's card (7 December 2026)

- Register `data/research/v53/persons_figures.json` → `tools/gen_depth_1812.py` (`cite53`, `stops53`, `look53`): new people, further stops,
  `figure` and `realm`. The first source of a line is its provenance; the others are named in its citation.
- Schema 2.4, a proposal: `Person.figure` (`drawing: UniformDrawing`, `over`, `sash`, `stars`, `carried`, `hair`, `build`, `horse`,
  `postures[]` and `suite[]` by a battle's hours, `parts[]` with evidence and provenance) and `Person.realm` (title, realm, seat).
  `core/validate.ts`: a colour needs a part with the source's words, a mounted posture a described horse, hours and battle must exist.
- `field3d/persons.ts`: `lookOf()` maps a figure to colours by part (null → hatched, as uniforms without a plate); `manOnFoot()` and
  `horseAndMan()` put a figure together from geometry.ts's exported pieces (legs, arms, the hero horse, the rider) and their own
  (trunk without kit, redingote, bicorne en bataille with cockade, forage cap, sash, star, nagaika, stool, a head of rounded pieces);
  poses are baked per bone on the CPU; every figure's hours are a vertex attribute and the shader folds away those not there; a head's
  turn, a horse's nod and tail are functions of `uTime`. `Persons.at(minutes)`, `Persons.summary(who, minutes)`. Hook in `view.ts`:
  construction after the trees, names of the suite within 120 m, the summary in the headquarters' pick card.
- `globe/figures.ts` + `globe/personcard.ts`: a person with `realm` is marked from any height by a cameo drawn from his `figure`
  (`cameo()`), scaled by the camera's distance, at his stop of the day or at the seat (class `cg-fig-seat`); a person's mark opens
  `PersonCard` (today by record, the chronicle and headquarters of the day, role, look part by part, portrait record), which follows
  the film's day and opens the room's page.

## 45. v53: «Тактика сверху» — the tactics of a battle read off its records (7 December 2026)

- `core/tactics.ts` — `readTactics(battle, ix)`: pure, no state. `moves` (unit, kind, from/to, start/end minute, the record, its
  number in the order of the hours, its phase, the terms a source names), `stands` (a formation named for a unit that stands),
  `lines` (each side's first places up to an hour after the first attack, and the last records of units recorded later; joined
  along the front, broken where two neighbours are over 3 km apart), `sides` (chiefs from the headquarters' records, plans, moves,
  terms, strengths, losses), `phases` (without plans and outcome), `outcome`. A move's phase is the one naming its commander
  while it moves, else the last begun by its arrival. Terms come from a fixed list of words (columns, line, square, skirmishers,
  grand battery, cavalry in mass, turning move, flank, bayonet; old orthography included) searched only inside the quotation of
  the record's citation or the text of the phase that names the commander. No schema change: plans and outcome are `BattlePhase`
  records titled «Замысел …» / «Итог …»; whose plan it is, is read from the commander named in the title.
- `globe/tactics.ts` — `tacticsSvg(tactics, {project, colour, minutes, focus})`: one drawing for any projection. The plan
  (`globe/field.ts`) draws it when `planTactics.on`, and then leaves out each unit's own trail, next-step arrow and name.
  `field3d/tactics.ts` — `GroundTactics` projects the same marks from the relief through the ground's camera;
  `FieldView.setTactics(on)` stops the film, keeps the rig at pitch 89.6°, bearing 0 over the field's middle (a drag pans),
  and gives the camera back on closing.
- `ui/tactics.ts` — `mountTactics(host, ix, {layer, focus, seek})` → `{element, open, available, set, toggle, update, sheet,
  dispose}`. One page at a time: the summary (who, when, where, strengths, the outcome with its source), then «Замысел», «Ход»
  (a phase picked moves the battle's clock and lights its arrows), «Сравнение» (formation, technique, strengths, losses side by
  side, each line with edition, page and flag). `sheet()` returns the object a `Dock.add()` takes and puts the panel's own
  button away.
- Data: `tools/reg_v53.py` (the vocabulary) and `tools/reg_v53_<battle>.py` write `data/research/v53/*.json` in the v52 shape;
  `tools/gen_depth_1812.py` reads v53 after v52 and merges `plans_1812.json`'s phases into battles already in the package.
- Checks: 73 tests (5 new in `tests/tactics.test.ts`); page 2.3 MB of 2.5.

## 46. v54: the assembly on the dock; the battles beside the page (7 December 2026)

- **One frame for every panel.** `chrono/src/ui/dock.ts` owns the strip of tabs and the single sheet. A feature hands it a `Sheet`
  (`id, label, short, panel, shown(), more(), order, transient`) and never positions itself: «Тактика» (`tactics.sheet()`), «Связи»
  (`mountLinks(..., { launcher: false })`), the ground's «Вид и слои», «Урок», the picked record. Cards that live outside the sheet
  (`.cg-g-inspect`, `.cg-person-card`) are dressed and closed by the dock as sheets (`OUTSIDE` selector, `cg-close` event).
- **The page's cartridge is split.** `data/eras/page.ts` lists `PAGE_CARTRIDGES`: the cartridge without its heavy part plus
  `rest: { battles: 'field/1812-battles.json' }`. `main.ts` fetches the rest beside the page, then starts; `tools/pack.mjs` writes
  the file. No request leaves the build (section 9). Tests and tools import the whole cartridge from `data/eras/1812/index.ts`.
- **The picture's centre.** The ground's camera offsets its view by what the sheet and strips cover (`inset()`), gliding; in
  «Только поле» it snaps to zero, so the frame stays a function of time alone (the determinism row of `tools/measure.mjs`).
- **Near the ground on the globe.** Ribbons: `scale = clamp(distanceKm / 1500, 0.006, 1.4)`; exposure × `1 + 0.75·smoothstep(500, 60, km)`.

## 47. v57: the light, the air, the materials and the town's film (8 December 2026)

- `field3d/common.ts` — `airOf(sun, weather)`: colour ramps by the sun's height (keys in degrees, eased): the sun, the sky's and
  the ground's light, the dome's top, the horizon towards the sun (`horizon`) and away from it (`anti`), the near air (`fog`) and
  the far air (`far`), `night`. `Weather` — smoke, haze, rain from `core/air.ts`, `fire` from the town's seats. The dome mixes
  `anti`→`horizon` by azimuth (narrow and warm towards a low sun) and draws a fire's glow on the low sky in its direction.
  `AIR_GLSL` adds `uFarAir`, `uFire` (x, z, radius, strength), `uFireAir`: the distance's air goes to `far` away from the sun and
  `fog` towards it (`0.18x + 0.8x²`, x = density × distance); `fireAir` adds the glow of the smoke over a fire along the ray.
- `field3d/post.ts` — the print: soft contrast, chroma over 0.25 compressed by half, a lazurite/gold split tone, blacks lifted to
  #07090D after the vignette; `exposure` set by the view (night ×1.7); the rays (`RAYS_FS`, 32 taps towards the sun's screen
  place at a quarter of the resolution, only when `raysOn` — the top tier — and the view's `sun.k` > 0).
- `field3d/materials.ts` — `LAND_MATERIAL_GLSL` (`landMaterial`, `skyIn`, `riverWater`; `uRiver` from the manifest's method),
  `SURFACE_GLSL` (`weathered`, `matt`): hooked into `ground.ts` and `works.ts` by a line each.
- `field3d/rain.ts` — 5 200 streaks in a 90 m tile round the eye, one draw call, drawn while `airNow.rain` > 0.02.
- `field3d/cut.ts` — `Reel`: scenes, shots, `finish()` (dark holds, flights, pace, leads), `pace`, `rate`, `timeAt`, `minuteAt`,
  `shotAt`, `sceneAt`, `pose`, `keep`, `dark`; `flightMax`; a dark passage crosses between 24 % and 76 % of its seconds.
  `CutScene.air` — a scene carried by a span of the air (the director shows the span's text, timing and first source).
- `field3d/citycut.ts` — `CityCut extends Reel`; `builtFrom()` — the works' triangles to a 3 m height grid (streets are where
  nothing over 0.6 m stands; the eye keeps over roofs and walls' walks); `fireGlow()`; shots `wide`, `street`, `wall`,
  `panorama`; a phase naming a far place first opens there (`alt`); words of a height («с холма») take the panorama unnamed.
  `FieldView.setFilm` builds it where the plan lays masonry; `Director` takes `cut` and `title`.
- Globe: `EARTH_FRAG` terminator `smoothstep(-.22, .42)`, `AIR_FRAG` limb `pow(…, 2.3)`; `ribbons.ts` `hair` factor
  (1 → 0.05 from 700 to 120 km) with a sub-pixel `uPad`; relief exposure lift ×2.05 under 60 km (from 900 km); `shell.ts` titles'
  opacity eased and `--cg-in` lifting `.cg-title`/`.cg-cap` by up to half a rem.


## 45. v57: a town one walks in; «тогда» at its places (8 December 2026)

- `tools/blocks_moscow.py <scan>` / `tools/blocks_smolensk.py <scan>`: the plan's quarters (outline in scan pixels, the edges that face
  a street as a string of 0/1), the streets' paper (one-bit PNG of the scan's window), the hatched rows (Moscow), the streets as lines
  (Smolensk). Each checks the scan's sha256 against the register. `tools/plan_*.py` lay them through the tie into the plan file's
  `city` (`blocks`, `rows`, `lanes`, `town`, `streets`, `squares`, `views`, `editions`, `paving` {file, rect}) and write the paving
  raster in the ground's own frame (r street, g square, b inside a quarter).
- `field3d/city.ts` — `City(g, plan.city, plan.masonry, worksMaterial, shared)`: one indexed mesh (bytes for normals and colours, the
  works material's kinds), houses by `rnd(quarter, edge, lot)`; `collide(x, z, r)` against a 24-m grid of footprints, circles and wall
  strips (no strip within 11 m of a gate tower); `pick(origin, dir)` marches the ray 0.8 m at a time; `place(x, z)` names a street or
  square. `buildWater(g, shared)`: the river as one sheet (5 × 5 under each cell of the grid). Tests: `tests/city.test.ts`.
- `field3d/view.ts`: the walk is held by `City.collide` (an eye over 4 m — a belfry — is not); a single touch on the town opens its card
  after 330 ms unless a second touch makes it a double; `visitView()` stands at an archive sheet's point and shows `.cg-g-then`.

## 48. v58: the landmarks and the sun's shadows (8 December 2026)

- `field3d/landmarks.ts` — `Builder` (position, smooth normal, colour, kind — the works' attributes): `lathe` (smooth round its
  axis, each band its own slope, a paint by face and band for the heads' patterns), `box`, `onion`, `helm`, `tent` (ribs,
  dormers), `arches`, `kokoshniks`, `zakomaras`, `pilasters`, `windows`, `clocks`, `cross`, `finial`. `HEROES` by name;
  `isLandmark` (works.ts skips them), `landmarkNote` (the card's «Облик в 1812 г.», view.ts showCityCard), `buildLandmarks(g,
  masonry)` (one geometry; view.ts adds it with the works' material, layer 1). `PETERSBURG` names two models.
- `field3d/sunshadow.ts` — `SunShadow`: a 2048² depth target, an orthographic camera along the sun over a square (75 m at a man's
  height ahead of him, up to 700 m round the look point from the air), snapped to texels; during the pass the eye uniform stands
  on the sun's side (the trees turn to it, their fade radius lifted) and the shadow sampler reads a 1×1 stand-in. AIR_GLSL:
  `uSunShadow`, `uSunShadowMat`, `uSunShadowK`, `sunShadow(p)`; used in `matt()`, the trees, the grass, the figures, and the
  land (`#define landMaterial(...) landMaterialLit(..., lit)` in LAND_MATERIAL_GLSL). `contactTexture(built)` — footprints
  blurred into an R8 texture, `uContact*` on the land. `builtFrom` now spans the drawn box only.

## 48. v58: the horizon and Petersburg (8 December 2026)

- `tools/horizon.py` → `field/<id>-far.json` beside each ground: `{near, far}` grids (rows × cols, north/west/step in degrees), `base`,
  packed uint16 (14 bits height in 0.5 m over `base`, 2 bits class: 0 land, 1 wood, 2 water, 3 town), `source`, `classes`, `note`.
  `field3d/horizon.ts`: `readFar(raw)`, `sample(f, lat, lng)` (near grid first, then far), `new Horizon(ground, far, terrainUniforms)`
  — one mesh (`aSeam` = offset from the square, fade; `aClass` = wood, water, town) with its own shader that reuses LAND_GLSL,
  LAND_MATERIAL_GLSL and AIR_GLSL; `view.ts` loads it with the ground and falls back to `g.sides()` when the file is missing.
- Petersburg: `tools/terrain_petersburg.py` → `tools/tie_petersburg.py <jp2> --write` (tie in the register) →
  `tools/blocks_petersburg.py <jp2> --write` → `tools/plan_petersburg.py` → `tools/gen_depth_1812.py` (reads `data/research/v57/*_1812.json`
  like v52). The register's `buildings` take `from_px`/`to_px` (a hall along its axis) or `px` + `yaw_from_px`; the plan file is the
  same shape as Moscow's. `works.ts` kinds: `spire` (square shaft in tiers, cupola, gilt needle to `h`), `domed` (body, drum, low dome,
  lantern).

## 49. v59: the houses by the sheets, the near detail, the fire on the houses (8 December 2026)

- `city.ts` `layout(L, st, seed)` — a stone front by the «Собрание фасадов» (1809): 'long', 'gate', 'small', 'pediment', 'plain';
  `stoneHouse` and `stoneDetail` share it. `mezzanineHouse` — a wooden house with a mezzanine (reconstruction).
- The near detail: `City.job(x, z, f)` files a house's detail builder in its 120 m tile; `City.near3d(eye)` builds a tile once when
  the eye comes within 150 m (and the eye is under 260 m up) and shows only those tiles. Builders: `frameAt`, `drainpipe`,
  `stoneDetail` (frames, risalits' pediments, rustication, quoins, cornice blocks; for a plain far house a front of windows),
  `woodDetail` (shutters, woodpile, well, cart), `manorDetail`, `awning`.
- The fire: `Geo.ctx` → attribute `aBurn` (catch minute, floor, height, wood); `cityMaterial` (the works' surfaces and light from
  materials.ts, double-sided) sags and chars wood, soots stone, drops roofs, glows embers by `uMinute` (`City.setMinute`). The
  minute a house catches: `burnAt` over the plan's blaze seats. blaze.ts fades its glow and flames near the eye.
- `City.streetEye(id)` — the point on a street's line with houses nearest on both hands and the longest free way ahead.

## 50. v60: the world on demand — a light first screen, the rest beside the page (8 December 2026)

- **The page is the engine.** `docs/chrono/index.html` (2 KB) names one script and one stylesheet in `assets/`; Rolldown's
  `codeSplitting` puts every module the first screen runs into that script, and `import()` brings the rest with its own styles
  (`cssCodeSplit`): `field3d/view` (the ground's engine), `ui/tactics`, `ui/links`, `ui/pause`, `ui/finds` (after the first frame),
  `field3d/bench`. `readGrounds` lives in `field3d/manifest.ts` so the first screen does not import the ground's engine.
- **The cartridge in a core and shelves.** `core/shelves.ts` (`cutCartridge`, `inventoryOf`, `putShelf`) is the one definition of
  the cut; `vite.config.ts` runs it through Vite's module runner at build and writes `era/<id>/core|<shelf>.<hash>.json`; the page
  learns the files from `virtual:chrono-eras`. `core/load.ts` `openEra(core, read)` gives an index whose maps are filled in place
  when `need(…)` brings a shelf; the inventory (`roster`, `events`, `fields`, `gridOf`) is whole from the core. A view that reads
  records asks for its shelves first and shows one line meanwhile (`shell.wait`, `.cg-r-wait`, `.cg-c-wait`, `.cg-pc-wait`).
- **The world's own layers** are files too: `world/rivers.<hash>.json` (`globe/riverpack.ts`).
- **Grids of a ground** are PNG grid files: rows = byte planes of the layers, header in iTXt; heights as zig-zagged planar
  differences. `field3d/gridfile.ts` inflates with `DecompressionStream`; integers only, so the land and every frame are unchanged.
- **The budgets** (`tools/measure.mjs`): the first screen (page + whatever is asked for before `__chrono.firstFrame`, pictures of
  the relief apart) ≤ 1500 KB, each part ≤ 1000 KB, the preview ≤ 200 files; the Moscow ground view is printed for the record.

## 51. v60: scenes after paintings (8–9 December 2026)

- **The layer, not the schema.** A scene is a record of `field/scenes-<eraId>.json` beside the page (`core/scenes.ts`), written by
  `tools/gen_scenes_1812.py` from the register `data/research/v60/scenes_1812.json`; its painting is an archive sheet of the
  cartridge (schema 2.3), so the cartridge's schema is unchanged. The generator resolves every reference — `pkg` (a battle's
  feature, unit, phase or headquarters, a fire record, a chronicle event) to the package's own provenance, `ed` to an edition of the
  register with its page — and stops on a missing record, a missing file or a file over 300 KB.
- **The stage.** `field3d/scene.ts` `SceneStage` places the sheet's groups in metres east and north of an anchor (a feature's point,
  or a street's best eye with the street ahead), at deterministic places in each group's ellipse, pushed out of the houses; figures
  are posed from the army's builders (`geometry.ts`) by bone matrices, coloured from the package's plates or hatched where no source
  names the colour; one mesh of figures, one of shadows, one of instanced smoke — three draw calls. Motion (a head, a horse's nod, the
  charge's bob, the smoke) reads the ground's clock (`uTime`); `at(minute)` shows the people within 30 minutes of the scene's minute,
  so a frame stays a function of the clock.
- **The view.** `FieldView.lookFrom` (the artist's eye, bearing, tilt and lens through the walk rig's easing), `orbitAt`, `lens`, `hold`
  (the clock held at the painting's minute). A scene without a ground opens its painting over the globe; the film goes to the scene's
  day where the film reaches it, the free camera to its place.
- **The sheet** (`ui/scene.ts`): presentation first — title, day, two lines, the people, four doors; the painting with author, year,
  collection and terms; «Что верно, а что — нет» with a verdict (как в документах / расходится / только у художника / наше
  допущение), the evidence label and who says so; the edition, the page, the call number and the marks under «Источник».
- **Main scenes of a person** (`globe/personcard.ts`): the painted scenes, then the film's moments — chronicle events of a fight, a
  treaty or a decision whose `personIds` name him or whose sides' commanders do (a sovereign by name and number, anyone else by
  surname, with initials where two share it).

## 52. v63: the yards; Paris on the ground, two moments on one file (9 December 2026)

- **Yards** (`city.ts` `buildYards`, after every house): each lot (`YardLot`) runs from its house into the quarter to the quarter's middle
  (ray-cast against the quarter's outline; no deeper than 60 m, a manor's 90). By the lot's kind and a fixed seed: a wing and services
  behind a stone house, a shed (and a bath) behind a wooden one, a store behind shops, service wings behind a manor; fences on the lot's
  side and back. A stone quarter's deep middle gets court blocks in jittered rows; other deep middles are orchards. `City.yardMask`
  (RGBA 1024² over the paving's rectangle: r trodden yard, g beds, b orchard, a the lot's direction) → `uYard` in ground.ts;
  `cover.setGardens` → fruit trees (trees.ts, kind 4) only inside orchards.
- **Two moments on one file.** `readPlan(raw, g, on)` keeps only what stood on the ISO day `on` (`since`, `until` on walls, towers,
  buildings, castles); view.ts passes the battle's date. Paris: the battle `bastille` (14 July 1789, chapter «Корни») and `paris`
  (30–31 March 1814, chapter «Париж») share `paris-ground.png` and `paris-plan1812.json`.
- **A castle** (`Masonry.castles`, works.ts): towers (lathes from the moat's floor), curtains to their height round open courts
  (`ShapeUtils.triangulateShape`, the body set out so the courts lie inside), the dry moat (its floor; `castleCut` → `uCut*`: the land
  is discarded over moat-less-body), the outer wall from the floor up past the street, the bastion with its garden, the drawbridge
  (raised). city.ts adds the moat and the bastion as solids (no house, no walk) with the castle's card.
- **Paris houses**: `CityLayer.style = 'paris'` — every lot a stone house 7.5–16 m wide, wall to wall in a close-built quarter, 4–5
  storeys there and 2–4 in a quarter of gardens (`parisHouse`: shops or a carriage gate, tall windows, a balcony now and then, cornice,
  `mansard` of slate or old tile with dormers, a stack on the party wall; far out the body, the mansard and dark bands); stone walls for
  fences; the yards in the Paris palette. `CityLayer.heart` + `nearRadius`: where the houses are drawn whole (the Bastille, 600 m).
- Paris tools: `tools/terrain_paris.py` → `tools/tie_paris.py` (de Fer 1705, LOC 2001620493, by the Seine: 0.995 m/px, turn −27.9°,
  ±70 m) → `tools/blocks_paris.py <jp2> --write` (the engraving's quarters: stipple and hatch inside outlines, streets as the sheet's
  clean paper with the names lifted off; today's water, the castle's moat and bastion with 30 m round them and three open grounds kept out; quarters cut by a box of the sheet dropped; 472 quarters) →
  `tools/plan_paris.py` (the castle from the plan of 1789 laid on the sheet of 1705, buildings with `since`/`until`, the town, the
  paving `paris-city1705.png` — the streets' paper, open ground within 15 m of a quarter, 40 m round the castle and the register's two
  streets to it, the anchors of the scene «Взятие Бастилии» in the manifest entry `bastille`) → `tools/gen_depth_1812.py`
  (reads `data/research/v63/*.json`). The manifest's `anchors` (entry `bastille`: the castle; entry `paris`: the places of 1814)
  are written by `plan_paris.py`; `terrain_dem.merge_manifest` keeps them (and `files.life`) when a ground is surveyed again.
- **A ground's life by its manifest**: `GroundManifest.files.life` (optional) names the streets' life file (`tools/gen_life_1812.py`
  writes it for Moscow); view.ts asks for it only then — a ground without one asks for nothing.

## 53. ON VIEW (15 December 2026)

- `src/data_onview.js` holds two independent sources per confirmed record. Each sale carries the amount in whole
  units of its original currency, including buyer’s premium. A null `show` means that a public display after the sale
  has yet to be established. Timed shows include both boundary dates. A permanent display requires a museum record.
  `ovStatusAt` derives status from the dates and the site's local day. `checked` records the last editorial review.
- `src/onview.js` renders `#onview` and `#onview/<id>` inside the app. Hammer links use the sale ID and validate
  the artist, title, sale date and, where recorded, year. Explicit title or date variants stay attached to that lot ID.
  The separate Christie’s pilot leaves Hammer totals unchanged.
  `#school/onview` opens a bilingual exercise in `src/school.js` backed by the Hockney record.
- `src/onview_globe.js` shares the World’s Natural Earth data, orthographic projection conventions, engraved borders
  and great-circle helpers. A separate Canvas camera rotates towards the selected events. City counts are unique per
  work and reflect all filters except the city selection. When only a sale is known, the map draws one point.
- `ovDimensions` reads height × width, optional depth and repeated panels from the catalogue’s centimetre notation.
  The gallery takes locally credited images from `docs/img/onview/` or draws a measured frame. The image source,
  licence and museum reference are separate from evidence of a post-sale exhibition.
- `build.py` validates the records before writing the site. Run `npm run test:onview` for schema and date cases,
  then `npm run audit:onview` against the built site with Playwright Chromium or a local executable in `CHROME`.
  Run `npm run audit:onview -- --shots` to refresh the six [screenshots and source register](audit/on-view.md) illustrations.
- `src/data_onview_museums.js` adds `OV_COLLECTION`, `OV_VENUES` and `OV_EVENTS` in the ON VIEW data slot.
  The original `ON_VIEW` array still requires a sale. The UI joins by immutable object ID and distinguishes
  `OnViewWork` from `OnViewMuseum`. An optional historical lot is separate from the priced Hammer sales.
  `collection.venueId` identifies the collection's building or department. Only `show` supplies display evidence.
  `checkAccess` can exclude a permanent listing from the visit filter while another exhibition uses that room.
- `src/onview_calendar.js` handles `#onview/russia[/<city>]`, `#onview/events[/<city-or-event>]` and the local
  venue diagram. `venueId` resolves to a bilingual address and latitude/longitude, shared by the calendar and records.
  A dated exhibition references the precise works that appear in it. The Christie’s event references lots sold there.
  The venue's IANA time zone determines the calendar day for events and museum displays. The city walk is inactive.
  `#school/onview-russia` compares Serov’s accession 1535 with an auctioned drawing.
- `npm run audit:onview:cities -- --shots` captures the [64 city screens](audit/on-view/cities/README.md)
  after the build. [Evidence](audit/on-view/collections.md) is maintained independently of the browser rendering.

## 54. v67: one platform (18 December 2026)
- **Registries, not files.** `src/data_platform.js` holds `PL_SCENES` (22 1:1 scenes: id, names, year, place, subject),
  `PL_SUBJECTS` and `PL_CITIES` (eight cities: quarters and sights with coordinates). `src/data_school_subjects.js`,
  `src/data_eye_more.js`, `src/data_city_streets.js` (generated) and `src/data_images.js` (`PL_IMG`, from `data/images_enrich.json`)
  are the other registries. No new files under `docs/` and no new chrono files: the preview's file ceiling is untouched.
- **Scopes.** Data files sit outside the app's wrapper: they reach the language through `document.documentElement.dataset.lang`
  or `window.__L10N`, and the artifact test through `window.__plInArtifact` (set in `app.js`). Engines `pl_*.js` are pasted
  inside the wrapper (build.py) and use `L10N`, `go`, `store` directly.
- **One occupancy list.** Every label on the World canvas — the mode layer's, `drawCities`, `glbPlacesDraw` (`opts.avoid`) — asks
  the same `boxes`; the network reserves its circles (and their vault and stone signs) after its own labels.
- **Deep zoom.** `WD_ZMAX` stays 16; `wdZCap(anchor)` lifts it to `WD_ZDEEP` 4096 within 0.6° of a `PL_CITIES` centre. `drawPlan`
  fades the ring (×150–230), quarters (×150–760) and points (from ×480); above ×60 the plate is parchment and the country layers
  stop; scenes link to `chrono/#ground-<id>` (`plSceneHref`, none inside an artifact).
- **Routes.** `#school/<subject>[/<module>]`, `#school/art-market`, `#eye/{art,geo,lit,sci}`, `#onview/navigator/<city>[/<id>]`.
  Old lens addresses redirect to the navigator.
- **Read also.** `ensureReadOn()` adds the block after a view has drawn, so a single document listener handles
  `.readon [data-go]` and `.spread-nav [data-go]` unless the view already handled the click.
- **Language.** Russian texts are whole-node entries keyed with `#` for numbers, filled in order; `navL()` reads the Navigator's
  research by exact text. Polity names live in `pack.pol` and are read by `wdPol`; plain city names in `pack.ui` override them.


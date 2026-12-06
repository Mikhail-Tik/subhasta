# Subhasta as a classroom atlas

Review of `80703b8372676ae7829954188aad8ae75723aaca`, 6 December 2026. The findings below refer to that revision. The follow-up changes can be tested on the review branch.

## What a student encounters

The terminal at `/subhasta/` and the educational globe at `/subhasta/chrono/` have different readers, entry points and builds. The live deployment asks for the owner's site password. The committed ChronoGlobe page rebuilt byte for byte. Its 1,966 KiB HTML calls on relief and sound files as needed. Seven chapters and 18 film beats cover the Russian campaign. The reading room links 96 synchrony records, but all seven chapter quiz lists are empty. The separate terminal already offers games, then-and-now image searches and trade geography.

The first improvement belongs between looking and learning. Hold a documented day on screen, give the pupil two observers with different access to events and ask what each account establishes. The reader should be able to reopen the same date and region, see a source and finish the activity when 3D is unavailable.

## Audit findings and follow-up

| Finding on the baseline | Consequence in a lesson | Acceptance check |
| --- | --- | --- |
| The reading room used distance from a representative date even on month- and year-only material. Fractional day numbers were rounded after noon. The bibliography generator inferred a publication year from the last year in the title. | A pupil could see two items assigned to the same day or century for the wrong reason. | No exact-day jump for year-only artwork, dual dates stay stable through midnight, and an encyclopedia about 1812 does not acquire an 1812 publication date. |
| Every regional/lens day link serialized to `#v`. The global film controls could intercept arrows or Space inside the reader. | A teacher sharing a comparison could send pupils back to the opening chapter, or change the film while they read. | Reload a September link, switch to another lens and check normal keyboard scrolling. Legacy chapter and dossier links should still open. |
| Reading room distribution was 38 Army, 22 Petersburg, 18 Moscow, 12 Provinces and 6 Europe. These editorial groupings mix observer, geography and institution. | A French account of a Russian event might look like evidence of what happened in France. | Attach separate place-of-event and voice metadata when scaling. Use a dated, independently located overseas record for the first cross-regional comparison. |
| The Pages workflow encrypted and uploaded tracked output without rebuilding or testing it. On a missing WebGL context the historical reader stopped at an error. | A green deploy could conceal stale assets; a school device could see only a hardware instruction. | Rebuild both pages from a clean checkout, compare the tracked artifacts and require a browser for the PR rendering check. Complete the lesson through the 2D fallback. |
| Of 75 terminal customs observations, 34 were reported as imports. Map arcs connected hub cities, while data used country/territory totals. Some mirror observations describe the same period and direction. | The student could assign a declaration to the wrong authority or mistake two estimates for additive city-level trade. | Show origin, destination, year, commodity and actual declaring authority. Compare the UK–US mirror reports in 2025; keep their values separate. |

## Reproducing the review

Use Node 24. Run `npm ci && npm run check` at the repository root. In `chrono/` run `npm ci && npm run check`. The atlas also has an independent `npm run check:release` command to audit the evidence under the strict rules. At the baseline, authoring mode reported zero errors and 36 warnings. Strict mode reported 29 errors and seven warnings, including unsettled evidence and incomplete coverage. The validation counted 352 V, 682 S and eight U uses. Engineering checks and editorial release approval answer different questions.

From the packed `docs/` directory serve the two applications on the same origin. Start at `chrono/#lesson-september-1812`. Compare the dated report to the scene at Borodino, replay the Moscow and Fili stops, examine the credit and date on the Paris print, and read the 14 September entry at Old Kaskaskia. Test wrong and correct answers. Switch languages, reopen the lesson, use reduced motion and disable WebGL for a second run. Also try `chrono/#v?date=1812-09-07&region=army&lens=everyday` and the older `chrono/#p-kutuzov`.

## Continuing the work with Claude

`CLAUDE.md`, `STATE.md` and the existing commands in `.claude/commands/` describe the owner's editorial standards. The new lesson is registered alongside the 1812 cartridge in `chrono/src/data/eras/index.ts`. Its bilingual content is in `chrono/src/data/eras/1812/lesson.json`. Historic material and present-day site interpretation must retain separate dates and citations. The cleanest next test is a pupil explaining what Volkonsky could have known at Fili and naming the evidence that would change that answer.

For the next region, choose one historical question and one local primary source before adding camera moves. Label the national textbook reading explicitly in exam mode. Give the inquiry view room for rival interpretations and translated evidence. For modern politics and economics, introduce a separately dated layer with observations, revisions, source geography and a switch back to historical boundaries. The existing ChronoGlobe brief ends in 2022, so extending the historical cartridge into current events requires a deliberate editorial scope decision. Cross-country trade customs, identified shipments and city-level estimates should remain distinguishable in the interface. Physical-device performance, licensed same-view photography, educator review and pupil learning outcomes remain open.

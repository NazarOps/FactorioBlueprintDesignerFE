# Frontend progress

## Editor first draft — 2026-11-28

Branch: `feat/editor-first-draft`

Scope follows [V1 requirements](docs/Factorio_Blueprint_Designer_V1_Requirements.md): implement the Milestone 1 guest editor and automatic IndexedDB persistence together. Factorio string compatibility remains Milestone 2.

### Implemented

- Configured PixiJS, Zustand, Tailwind CSS, Zod and React Hook Form; enabled strict TypeScript checking.
- Added nine draft entity prototypes across logistics, production, storage and power. The list is provisional until the Factorio compatibility target is agreed.
- Added pure footprint, hit-testing and collision rules, including negative coordinates.
- Added placement, selection, move, rotation, deletion and up to 100 undo steps. History is scoped to the current document and resets on switching.
- Added multiple local blueprints with creation, rename, reopen and confirmed deletion.
- Added versioned, validated IndexedDB workspace records and serialized autosaves. Save success follows transaction completion; failed saves preserve the draft and expose retry.
- Built the PixiJS grid with placement previews, drag-to-move, pan, cursor-anchored zoom, fit and resizing.
- Built the palette with search/categories, toolbar, inspector, keyboard shortcuts and local-storage notice.
- Added optional local game icons with schematic rendering when those ignored assets are absent.
- Replaced the Vite starter screen and metadata.

### Validation log

- Initial unit/integration suite: **8 tests passed** for footprint collisions, editor commands/history, document independence, IndexedDB round trips, ordered writes, failed writes and deletion.
- Initial ESLint and strict TypeScript production build: **passed**.
- Browser checks found and prompted fixes for native dialog dismissal during StrictMode remount and Pixi global resource cleanup during overlapping async initialization.
- Final Chromium suite: **6 browser workflows passed**. Coverage includes placement/move/rotation/history, overlap rejection, reload, offline edits, multiple documents, new-tab restoration, deletion, missing-asset fallback, anchored zoom, failed-save recovery, drag cancellation and pan/resize grid snapping.
- Actual close/restart verification passed using a short temporary Chromium profile. A long profile path under this Windows checkout prevented Chromium's IndexedDB setup; the test now avoids that path limit and retries cleanup of briefly locked browser logs.
- Final `npm run lint`, `npm run build` and `npm test`: **passed**, with **8 unit/storage tests**.
- Reviewed the editor screenshot and retained [a UI preview](docs/screenshots/editor-draft.png). Browser traces and additional screenshots remain ignored under `test-results/`.

### Milestone 1 verification in Chromium

| Requirement group | Evidence | Result |
| --- | --- | --- |
| Create, rename, reopen, delete and keep multiple blueprints | Browser library and reload/new-tab workflows | Passed |
| Place, move, rotate, remove and reject overlapping footprints | Domain tests and actual canvas interactions | Passed |
| Automatic IndexedDB storage with ordered writes | Storage tests, browser reload and save-failure/retry checks | Passed |
| Resume after closing and restarting the browser | Persistent-profile Chromium close/relaunch test | Passed |
| Guest editing without backend/network access | Browser offline edit/save then reload | Passed |

This is a verified first draft in Chromium, not a declaration of complete V1 release acceptance. Milestone 2 and the open compatibility decisions below still apply.

### Focused commits

The eight original commits were reworded locally to add `Refs:` footers. Their file trees, authors and timestamps are unchanged; the hashes below replace the original hashes.

| Current commit | Original commit | Work | Referenced frontend issues |
| --- | --- | --- | --- |
| `77a0d65` | `71e5c73` | Dependencies, theme and strict TypeScript | #8 |
| `aaf78fb` | `f1e04cf` | Commands, catalog, persistence and unit/storage tests | #9, #10, #12, #13, #14, #15, #16, #21, #22, #23, #24 |
| `3979457` | `69642c2` | PixiJS grid, pointer gestures and keyboard commands | #11, #13, #14, #15, #26 |
| `1425b44` | `5e76db6` | Palette, toolbar and inspector | #12, #14, #15, #21, #26 |
| `1bdb2ba` | `d7abf5d` | Application shell, library, dialogs and help | #8, #16, #22, #23, #24, #25, #26 |
| `14b6c38` | `b7bee1f` | PixiJS StrictMode resource cleanup fix | #11 |
| `440a8fd` | `754d2e8` | Six Playwright workflows | #11, #13, #14, #15, #16, #21, #22, #23, #24, #25, #27 |
| `927a1f3` | `ca17884` | Progress log, README, stack status and screenshot | #7, #8, #25, #27 |

Issue numbers refer to [NazarOps/FactorioBlueprintDesignerFE](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues). These references identify contributions and do not close the issues or claim all of their acceptance criteria are complete.

### Issue traceability follow-up — 2026-11-28

- Reviewed the existing frontend issues and mapped all eight original commits to the relevant work items using non-closing `Refs:` footers. Confirmed the editor branch is absent from the remote before rewriting local history.
- Preserved the original history at local ref `refs/codex-backups/editor-first-draft-before-issue-references`. Verified the rewritten tip has exactly the same file tree as the original tip before editing documentation.
- Updated `AGENTS.md` to require issue review before implementation, issue references in commits/PRs/progress, new issues for changed requirements not already tracked, and explicit distinction between partial work and completed acceptance criteria.
- Existing issues already cover this editor draft; this traceability update does not change product requirements or require a duplicate implementation issue. The workflow documentation follows the foundation work tracked in [#8](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/8).
- Remaining issue-level work includes [#7](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/7) scope/browser decisions, [#8](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/8) routing/CI, [#17](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/17) performance measurement, and broader acceptance in [#26](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/26)/[#27](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/27). In [#24](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/24), deletion currently updates the in-memory library before the write completes; its database-confirmed UI acceptance criterion remains outstanding.
- Validation for the documentation follow-up: commit-to-issue mapping and unchanged implementation trees verified; `npm run lint`, `npm run build` and `git diff --check` passed. Prior test results above remain applicable because application and test code are unchanged.
- Follow-up commit: `docs(workflow): require frontend issue traceability`, referencing #8, contains the instruction updates and refreshed commit mapping in this log.

### Remaining / release boundaries

- Milestone 2 import/export is not implemented. No game-string compatibility is claimed.
- Agree the exact prototype list and Factorio version before serialization compatibility tests.
- Confirm desktop browser support and representative performance limits. Current browser automation targets Chromium.
- No service-worker/PWA first-load offline caching; editing and saves work without a backend after loading.
- Browser-local storage can be removed by clearing site data; there is no cloud backup.
- Concurrent editing in multiple tabs is not synchronized in this draft; use one editing tab.

### Latest update

Editor first draft complete, with the issue-level acceptance gaps documented above. Eight unit/storage tests and six browser workflows passed for the unchanged implementation. All eight original commits now reference frontend issues, and `AGENTS.md` defines the issue-tracking workflow for future implementation. No issue closure or deployment has been performed.

### README and branch publication follow-up — 2026-11-28

- Updated the README with the verified draft status, linked remaining acceptance gaps, and the contributor workflow for issue review, new requirements, commit references and progress logging. References: #7, #8, #24, #25, #26, #27 and the existing Milestone 2 issues.
- Application and test code remain unchanged; prior unit/browser results still apply. `npm run lint`, `npm run build` and `git diff --check` passed for this documentation update.
- The user requested publication of `feat/editor-first-draft` to GitHub after the focused README commit. The push result will be verified against the remote branch and reported separately.

## Prototype rotation correction — 2026-11-28

Branch: `fix/15-prototype-rotation`.

References: [#15](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/15) (prototype-specific rotation), [#12](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/12) (catalog metadata), and [#13](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/13) (placement rules). Reviewed these issues and #7 before implementation. This fixes existing FR-10/FR-12/FR-13 acceptance criteria; no duplicate issue or expanded recipe feature was needed.

### Implemented behavior

- Added explicit rotation capabilities to the existing nine-prototype catalog. Belts and inserters retain four cardinal directions. Assembling machine 1, stone furnaces, wooden/steel chests and small electric poles cannot be manually rotated.
- Applied the same rules to placement, footprints, keyboard commands, toolbar/inspector controls and Pixi rendering. Fixed entities stay upright and have no direction arrow or misleading cardinal label. The inspector explains why assembling machine 1 cannot rotate.
- Fixed entities are placed with direction 0 even after rotating a belt. Returning to a belt/inserter retains its remembered placement direction. With nothing selected outside placement mode, rotation is a no-op.
- Rejected rotations leave the document, revision, undo/redo history and autosave stream unchanged. Old saved fixed-entity directions remain readable and are ignored when rendering; this fix does not rewrite existing stored records.
- Clarified the requirements and help text using the official wiki: [assembling machine 1](https://wiki.factorio.com/Assembling_machine_1) cannot use fluids; [assembling machine 2](https://wiki.factorio.com/Assembling_machine_2) exposes its rotatable connection only for recipes requiring or producing fluid. This is connection orientation, not rotation of the machine body.

### Validation

- `npm.cmd test`: **19 unit/storage tests passed**, covering all four directional prototypes, all five fixed prototypes, remembered placement direction, no-selection behavior, legacy data, history and the existing storage checks.
- `npm.cmd run lint` and `npm.cmd run build`: **passed** after the final application changes.
- First Chromium run: all **7 workflows passed**. On Windows, the runner waited for its npm-launched dev server during cleanup; stopping that test server allowed a successful exit. A screenshot review also identified a missing canvas-ready wait after reload in the new test; added that wait before the final browser run.
- Final `npm.cmd run test:e2e`: **7 Chromium workflows passed in 40.1 seconds**, using a separately started Vite server to avoid the Windows cleanup issue. The new workflow verifies disabled rotation in placement/selection, keyboard rejection, unchanged undo behavior, restored fixed entities and persisted belt rotation. Reviewed the [rotation screenshot](docs/screenshots/entity-rotation.png): the assembler has no direction arrow; the belt points east; both rotation controls are disabled for the selected assembler.
- `git diff --check`: **passed**.

### Remaining boundaries

- Only assembling machine 1 is currently available. Assembling machines 2/3, recipe selection, fluid ports and recipe-aware rotation are not implemented. The correction does not add these deferred settings or claim rocket-fuel layouts are supported.
- The catalog and exact Factorio compatibility target remain provisional under #7. Milestone 2 import/export and the prior release gaps above remain open. No issue is closed by this correction.
- The pre-existing local `vite.config.ts` port change is outside this fix and is preserved.

## Editor spec TypeScript configuration fix — 2026-11-28

References: [#8](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/8) (verification tooling) and [#27](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/27) (Milestone 1 browser checks).

- `e2e/editor.spec.ts` and `playwright.config.ts` were outside the configured TypeScript projects. Reproduced TS2591 errors for the spec's `node:` imports under default compiler settings; the same spec passed with explicit Node types and modern language settings.
- Added `e2e/tsconfig.json`, extending the Node configuration with DOM libraries for browser evaluation callbacks, strict checking and a separate build-info file. Referenced it from the root project so `npm run build` now also checks the browser tests and Playwright configuration. Test assertions and application behavior are unchanged.
- Validation: `npm.cmd run lint` and `npm.cmd run build` passed. A clean `npm.cmd run test:e2e -- e2e/editor.spec.ts` run passed all **7 Chromium workflows in 35.8 seconds**. An earlier run was interrupted by Vite's full reload when the TypeScript configuration changed; the clean run includes the previously interrupted rotation workflow.
- Existing milestone acceptance gaps and open compatibility decisions remain as documented above. The pre-existing `vite.config.ts` modification is preserved; no issues are closed by this tooling fix.

### Vite configuration publication follow-up

- At the user's request, include the existing `vite.config.ts` setting for development port `1000` in a separate commit on `fix/15-prototype-rotation`. References: [#8](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/8).
- The lint and build checks above already passed with this setting present. Playwright continues to use its explicit port `5174`; all seven browser workflows passed with this configuration.

## Expanded building palette — 2026-11-29

Branch: `feat/41-expanded-entity-palette`, created from `master` at `6bf614e`. Fetched the current remote default branch before completion and confirmed the same starting revision. Reread the user's updated Mandatory Git Workflow in `AGENTS.md`; that user-authored edit is preserved separately from these changes.

References: [#41](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/41) (requested sprite-based building expansion), [#12](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/12) (catalog/palette), [#13](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/13) (footprints), [#15](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/15) (rotation), and [#7](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/7) (remaining compatibility decisions). Reviewed the frontend backlog and relevant acceptance criteria before implementation; created #41 for the newly requested scope. Requirements: FR-07 through FR-13, FR-15 through FR-17, NFR-08/NFR-09. The user explicitly left rails and vehicles out.

### Implemented behavior

- Expanded the palette from nine to **118 building prototypes**, including Space Age buildings. Added Fluids, Defense, Circuits, Space and Sandbox categories alongside the existing four categories; sandbox availability is explained in the palette.
- Added one static definition source shared by blueprint validation and editor metadata. The local generator extracts names and tile footprints from the supplied ignored prototype dump and checks corresponding entity sprites. Runtime editing does not read the dump. Original game assets remain ignored.
- Search accepts display or prototype names with case-insensitive matching and trimmed whitespace. Palette and canvas use the matching `entity/<prototype>.png` icons with schematic fallback on failure.
- Preserved the original nine prototypes and their placement/rotation rules. Expanded saved-data validation accepts all new types without a storage-record shape change or database migration.
- Applied explicit orientation capabilities, including rectangular splitters, pumps, boilers, generators, recyclers and combinators. Existing collision validation rejects blocked rotations without adding history or autosave revisions. Inspector footprints reflect the current rotation.
- Assemblers 2/3 and other machines with recipe-dependent fluid ports remain upright while recipe configuration is unavailable. Updated help and inspector text to describe the expanded layout scope.

### Actual validation

- `npm.cmd test`: **267 tests passed across four files**. Covers validation and commands for every catalog prototype, varied tile dimensions, rectangular rotation collision/history, excluded types and an IndexedDB round trip containing all 118 types.
- `npm.cmd run lint`: **passed** after final application/test changes.
- `npm.cmd run build`: **passed** after final application/test changes. An earlier run caught a NodeNext import-extension error in the new browser test; corrected the import before this successful run.
- Final `npm.cmd run test:e2e`: **9 Chromium workflows passed in 1.8 minutes** using a separately started Vite server. Covers categories, prototype-name search, keyboard palette selection, new-building placement/rotation, the rotated inspector dimensions, persistence/reload, missing-sprite fallback and all seven existing workflows, including browser restart and offline editing.
- Reviewed the final browser capture: assembler 3 is upright; the east-facing pump occupies and reports a 2 × 1 footprint; new category controls fit in the palette. No visual-regression or performance thresholds are claimed.
- `git diff --check`: **passed**.

### Remaining boundaries

- Rails, signals, rail infrastructure, vehicles, rolling stock, mobile robots, natural entities, effects and remnants are excluded. Only the four cardinal editor directions are represented, including for buildings with additional orientations in the game.
- This is layout planning with rectangular footprints. Terrain/platform restrictions, recipes, connected graphics, fluid/belt networks, underground endpoints and special sandbox behavior are not simulated. No in-game validity or import/export compatibility is claimed.
- Milestone 2, the exact Factorio compatibility version, broader browser acceptance and the pre-existing release gaps remain open. This change closes no issues and is not a V1 release acceptance declaration.

### Catalog documentation

- Documented the expanded editor scope in the V1 requirements and [entity catalog guide](docs/entity-catalog.md), including the exact definition source, regeneration command, categories, rotation limitations and deferred entity types. Updated the README's asset path and palette description.
- Added the reviewed [palette screenshot](docs/screenshots/expanded-entity-palette.png). Documentation and screenshot changes do not modify the already-validated application/test code. Final documentation/staged diff checks passed; the user's separate `AGENTS.md` edit is not included in the palette commits.

## Branded startup and sprite caching — 2026-11-29

Branch: `feat/44-startup-loading-screen`, created from refreshed `origin/master` at `5bbd6cb`. The working tree was clean before starting. Reviewed the full frontend backlog and the relevant #8/#10/#12 acceptance criteria; created [#44](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/44) for the user's newly requested startup screen and sprite cache. Supports FR-07, FR-15 through FR-19, NFR-01/NFR-06/NFR-08 through NFR-10 and the existing M1 work in #8, #10, #12 and #27.

### Sprite cache foundation

- Migrated the native IndexedDB schema from version 1 to version 2 by adding a disposable `assets` store. Blueprint records and their schema remain intact. Versioned sprite blobs are validated independently of workspace data; writes resolve only when their transaction commits.
- Added four storage integration tests for the version 1 upgrade with existing work, blob persistence across connections, obsolete/malformed entries, replacement isolation and aborted-write recovery.
- Foundation validation: `npm.cmd test` passed **271 tests across five files**. Lint and production build passed with the cache foundation present. The loader integration and final browser results are recorded in the follow-up below; no milestone or related issue closure is implied.

### Loading screen integration

- Added a full-screen industrial loader using `public/branding/logo.png`, an amber determinate progress bar, an animated indicator and current-task text. Progress counts workspace hydration, renderer-code loading, cache lookup, each of the 118 sprite preparations, cache completion and the renderer's actual ready callback. It has no simulated progress timer or minimum display delay.
- Read cached sprite blobs, decode images and reuse them in both the DOM palette and Pixi textures. Six workers fetch only missing/invalid sprites. The optional sprite network phase has a shared 15-second deadline; unavailable images prepare schematic fallbacks. Versioned cache replacement, decoding and transaction failures cannot overwrite blueprint records.
- Returning visits with a complete cache make **zero sprite network requests**. Corrupt/missing entries are fetched again. Cache-write errors and missing images leave the editor usable with explicit feedback. Storage hydration errors keep existing data untouched and offer retry; renderer/code failures offer reload recovery.
- Keep editor DOM controls inert and hidden from assistive technology, and keyboard commands disabled, until startup finishes. Respect reduced motion and fit the loader at 360 × 640. An empty saved library can finish without mounting a canvas. React StrictMode remains enabled and shares the asynchronous startup operation.
- Updated the requirements and README for the user's requested startup behavior, cache invalidation and offline boundary. Reviewed [desktop](docs/screenshots/startup-loading.png) and [small-screen](docs/screenshots/startup-loading-small.png) captures from successful browser checks.

### Actual final validation

- `npm.cmd test`: **271 tests passed across five files**, including the four new migration/cache tests.
- `npm.cmd run lint`: **passed**, with no remaining lint warnings.
- `npm.cmd run test:e2e`: **15 Chromium workflows passed in 1.9 minutes**: all nine existing editor workflows plus six startup tests. Coverage includes completion-based progress, inaccessible editor controls before handoff, cold/warm requests (118 → 0), restoration of a renamed workspace, offline-after-load use, corrupt/missing cache repair, missing-sprite fallback, failed cache transactions, storage retry, renderer failure, reduced motion, small layout, autosave and browser restart.
- Earlier browser runs exposed startup assertions using a five-second interaction timeout before initialization finished. Added explicit waits for the accessible editor handoff after navigation/reload; existing editor assertions are preserved. The renderer-failure fixture was also corrected to disable Pixi's Canvas/WebGPU fallbacks as well as WebGL. The final complete run above includes both corrections. Early test setup/type errors were fixed before the successful storage suite and type check.
- `npm.cmd run build`: **passed** (TypeScript project checks and Vite production build). Vite emitted a plugin timing advisory for copying the existing public assets; no application build errors remain.
- `git diff --check`: **passed** after the final application, test and documentation changes.

### Remaining boundaries

- Browser automation for this change targets Chromium. Other browser engines and quantitative load-time targets have not been accepted; zero warm sprite requests is verified without claiming a fixed startup duration.
- This cache covers optional sprites, not the application shell. No service worker/PWA first-load offline support is added. Clearing browser storage removes both local work and cached sprites.
- The existing Milestone 1 acceptance gaps, Milestone 2 import/export and compatibility decisions remain open. No related issue or milestone is closed. Cache foundation commit: `1e8360a` — `feat(storage): cache startup sprite blobs in IndexedDB` (Refs: #44, #10).

## Welcome screen and durable guest routing — 2026-11-29

Branch: `feat/8-welcome-guest-routing`, created from refreshed `origin/master` at `efc93d1` with a clean working tree. Reviewed the current V1 requirements, frontend backlog and [issue #8](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/8) before implementation. Existing application composition, strict TypeScript/StrictMode, editor/library, native IndexedDB persistence, initialization, sprite cache and CI were retained rather than reimplemented. Traceability: FR-17/FR-18, FR-30–FR-38; NFR-01/NFR-03–NFR-06/NFR-08–NFR-10/NFR-13; US-08–US-10.

### Implemented behavior

- Added React Router data-mode routes: `/` is the branded welcome screen; `/editor` is the existing guest library/editor. Login and Register are visibly disabled with post-V1 availability information. Continue as Guest uses client-side navigation, requires no credentials/API, and starts the existing completion-driven loader. Welcome does not open IndexedDB or request sprites.
- Preserved the existing ordered autosave subscription and hydrated workspace outside route lifetimes. Re-entering the editor reuses the session's workspace/assets while waiting for its newly mounted renderer. Refresh/direct editor visits run normal initialization and restore saved work; existing sprite-cache/storage/renderer recovery and schematic fallback remain available.
- Added a persistent parent navigation guard around child route error boundaries. Pending writes hold navigation until the latest save is confirmed. Failed saves retain the editor/draft and offer stay/retry actions; failed retries remain visible. Browser Back/Forward follow the same protection. Refresh/tab closure requests native confirmation while changes are pending or failed; users can still explicitly choose to leave.
- Protected unapplied rename text during browser navigation. The form reports dirty state through the app outlet context, without putting routing logic into the blueprint feature. Staying returns to the existing form; applying or canceling releases protection. Dialogs now use unique title IDs when the navigation prompt appears over a rename dialog.
- Added unknown-route recovery links and route error recovery through welcome. Shared modules remain independent of features, and domain/storage/serialization boundaries are unchanged. Backend transport, accounts, cloud query providers and Milestone 2 serialization remain deferred.
- Added the designated React Testing Library/user-event component checks with jsdom through Vitest. Existing CI already runs `npm ci`, lint, tests, build and Chromium workflows; no duplicate pipeline was introduced. Existing browser workflows now open `/editor`; the cold-start workflow additionally exercises guest entry from welcome.

### Actual validation

- `npm.cmd test`: **276 tests passed across six files** (271 existing domain/store/storage checks and five component/navigation/recovery checks).
- `npm.cmd run test:e2e`: **20 Chromium workflows passed in 3.5 minutes**. Includes all 15 prior editor/startup workflows and five routing workflows: welcome/disabled authentication/keyboard entry; no document reload on guest navigation; saved entity restoration through history, offline navigation, direct links and refresh; unknown routes; a deliberately pending IndexedDB transaction; failed-save retry, blocked browser Back and native tab-close confirmation; unapplied rename protection. Existing browser restart, cache reuse (118 → 0 sprite requests), recovery/fallback and editing checks passed.
- `npm.cmd run lint`: **passed** after final application and component fixture changes.
- Final `npm.cmd run build`: **passed**, including the completed application, browser specs and final component fixture adjustment. The existing public-asset copy emits Vite's plugin timing advisory, with no build errors.
- Production-preview Chromium smoke check on port 4174: **passed** for direct `/editor` with a rendered canvas, an unknown nested route, and welcome recovery from the production bundle. This verifies Vite preview's SPA fallback, not an external deployment.
- Earlier runs: the first failed-save browser fixture timed out after dismissing a reload prompt; switched the native unload check to tab closure, which exercises the same protection without Chromium's canceled-reload lifecycle hang. An intermediate full run was intentionally stopped to add dirty-form protection. Concurrent build/browser/unit work also exposed component fixture timing sensitivity; removed its unnecessary successful loader and allowed 15 seconds for component interactions without adding sleeps or changing assertions. The final complete suites above passed.

### Board and remaining boundaries

- Used existing **Frontend issues**, owner `NazarOps`, project **#11**, as explicitly identified by issue #8. Inspected the Status options, set #8 to **In Progress** before implementation and verified the resulting item status. The repository's placeholder project configuration is corrected in the documentation follow-up. No unrelated project statuses were changed.
- No implementation blocker remains for #8 in the tested Chromium/Vite environment. Review/merge remains outstanding; #8 must not be moved to Done before merge and acceptance. PR and final board verification are recorded in the follow-up below.
- Browser engines beyond Chromium and an external production host remain unverified. Production hosting must route application/deep-link URLs to `index.html` while serving assets normally. No deployment or PWA/offline first-load support is added. Local data remains subject to site-data deletion, and concurrent-tab synchronization remains deferred.
- The broader Milestone 1 acceptance work (#27), compatibility/browser decisions (#7), and Milestone 2 remain separate open work; this task does not declare V1 complete.

### Documentation and screenshot follow-up

- Updated README features/roadmap, architecture, tech-stack and testing guides to describe the implemented routes, navigation protection, designated component tooling, actual CI commands and production SPA fallback. Filled AGENTS.md's project placeholders with the verified existing Frontend issues project #11.
- Reviewed and included [desktop welcome](docs/screenshots/welcome-screen.png), [small welcome](docs/screenshots/welcome-screen-small.png), and [navigation storage failure](docs/screenshots/navigation-save-error.png) captures from the passing browser suite. Test palette icons use distributable synthetic sprites; original Factorio assets remain ignored. The screenshots verify the layout and messaging, not a new performance or visual-regression threshold.
- Implementation commit: `ed53650` — `feat(client): add durable guest routing and welcome screen` (Refs: #8). Final staged whitespace checks passed; the only source edit after the successful suites removed an extra blank line at EOF.

### Review handoff

- Documentation/screenshots commit: `4f1f9f1` — `docs(client): document guest routes and validation evidence` (Refs: #8).
- Pushed `feat/8-welcome-guest-routing` and opened [PR #48](https://github.com/NazarOps/FactorioBlueprintDesignerFE/pull/48) against `master`, including behavior, validation and screenshots. The PR is open for review; nothing has been merged or deployed.
- After opening the PR, moved #8 from **In Progress** to **In Review** on Frontend issues project #11 and verified the project item through GitHub CLI. Done remains reserved for merge and acceptance. No unrelated issue/project statuses changed.
- Local lint, build, all 276 tests, all 20 Chromium workflows, production-preview smoke and staged whitespace checks passed. GitHub's Validate Frontend check was observed running on the PR; its eventual result must be checked before merge. This publication record changes documentation only.

## Drag-box multi-entity selection — 2026-11-30

Branch: `feat/59-drag-selection`, created from freshly fetched `origin/master` at `1596bf9` with a clean working tree. Read the V1 requirements, architecture/coding/testing guides, frontend backlog and relevant selection/move criteria before implementation. Created [#59](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/59) for the user's requested multi-selection extension, supporting [#14](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/14), [#15](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/15), [#16](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/16), [#21](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/21) and [#27](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/27). Traceability: FR-09/FR-11/FR-12/FR-13, US-02, NFR-01/NFR-02/NFR-08/NFR-09/NFR-10.

### Implemented behavior

- Select (V): hold left click and drag from empty grid space to draw an amber rectangle. All footprints with positive-area overlap are highlighted live, including partially covered and rotated buildings. Selection works in every drag direction using world coordinates under pan/zoom; simple empty-space clicks clear selection.
- On release, the toolbar reports the selection count, the inspector shows group controls, and every selected entity's list button exposes `aria-pressed`. Clicking an unselected entity or a placed-entity list button selects that entity alone. Clicking an already selected member preserves the group for dragging.
- Drag any selected entity or use arrow keys with the grid focused to move the group. Shared pure validation checks the final layout, allowing movement into tiles vacated by other selected members. One blocked destination rejects the entire move; accepted moves preserve IDs/prototypes/directions and create one undo/autosave revision.
- Delete/Backspace, the toolbar and inspector remove the selection as one undoable edit. Erase still removes only the targeted entity. Group rotation is disabled; a single selected directional entity retains its existing rotation controls.
- Selection stays outside saved document data/history. Rectangle/move previews never autosave. Escape, pointer cancellation/capture loss, blur, changed tool/document/selection, camera commands/wheel zoom and resizing cancel pending drags. Document changes, undo/redo and palette choices clear selection.
- Updated requirements, README and in-app help/hints. Reviewed the [drag rectangle](docs/screenshots/box-selection-drag.png) and [completed selection](docs/screenshots/box-selection.png) screenshots; these captures use synthetic sprite fixtures.

### Actual validation

- `npm.cmd test`: **289 tests passed across seven files**, including eight geometry/group-validation cases and five new store workflows for selection isolation, atomic movement/deletion, rejection, history and rotation boundaries.
- `npm.cmd run lint`: **passed** after final application and browser-test changes.
- `npm.cmd run build`: **passed**, including strict application/browser-spec TypeScript checks and the production bundle. Vite's existing public-asset copying phase emitted a plugin timing advisory; there were no build errors.
- `npm.cmd run test:e2e`: **24 Chromium workflows passed in 3.5 minutes**. Includes all 20 prior editor/routing/startup workflows and four new selection workflows: group movement/deletion/history and persisted positions/removal; reverse selection with partial rotated footprints after zoom/pan; rectangle cancellation; and group move cancellation including actual native pointer-capture release. Saved work is verified after reload.
- The initial targeted run reported three passing selection workflows but hung during managed Vite shutdown. The final complete run reused the running server and exited successfully. Cleaned up only this task's hung runner and temporary Vite process afterward; the existing development server was preserved.
- `git diff --check`: **passed** before the documentation handoff; staged changes are checked again before commit.

### Board, review and remaining boundaries

- Inspected the actual Status field/options on **NazarOps / Frontend issues / project #11**, added #59, set it to **In Progress before implementation**, and verified that status through GitHub CLI. Assigned the existing V1 M1 milestone and enhancement label. No unrelated issue statuses changed.
- Changes and commits remain local for manual user testing/approval under `AGENTS.md`'s Mandatory Local Review and Publication Approval. No push, PR, merge or issue closure is performed. #59 remains In Progress while awaiting local review.
- Manual review: run `npm run dev`, open `/editor`, place several adjacent entities, press V and left-drag from empty space around them. Check outlines/count, drag a selected member, try a blocked group move, Delete/Undo, Escape, zoom/pan selection and save/reload. Rotation remains a single-entity action; box selection replaces the existing selection.
- Automated coverage is Chromium only. User manual acceptance, other browser engines, quantitative performance limits and the broader #14/#27 acceptance gaps remain unverified. This enhancement does not declare either V1 milestone complete or add Factorio import/export.

### Publication and upstream correction

- After the user reported that their push failed, inspected the local/remote refs. The feature branch was incorrectly tracking `origin/master`, and no remote feature branch existed. Published the reviewed implementation commit `2c91450` using `git push --set-upstream origin feat/59-drag-selection`. Verified that HEAD and its corrected upstream both resolved to that commit, with a clean working tree. No force push or default-branch change was needed.
- Opened [PR #60](https://github.com/NazarOps/FactorioBlueprintDesignerFE/pull/60) against `master`, with the selection behavior, existing validation results and screenshots. Moved #59 to **In Review** on Frontend issues project #11 and verified the resulting item status. No unrelated issue statuses changed; no merge or issue closure was performed.
- GitHub's **Validate Frontend** check was pending when inspected. The previously recorded 289 tests, 24 Chromium workflows, lint and build passed for the unchanged implementation. This follow-up changes publication documentation only; no application code or tests were modified or rerun. Manual testing is not claimed from the push troubleshooting request.

## Connected entity graphics — 2026-11-30

Branch: `fix/61-connected-entities`, created from freshly fetched `origin/master` at `6ea3483` with a clean working tree. Read the V1 requirements, coding/architecture/testing guides, the frontend issue list and relevant #11/#13 acceptance criteria before implementation. Created [#61](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/61) for the user's connected-entity correction, then expanded its recorded scope when the user asked whether the fix covered only belts. Traceability: FR-06/FR-08/FR-10/FR-12/FR-13, US-02, NFR-01/NFR-02/NFR-08/NFR-09. Supports existing #11/#12/#13/#15/#16/#21; does not resolve the broader #27 acceptance gates.

### Implemented behavior

- Placement already used touching tile footprints. The visible gaps came from displaying inventory icons at 79% of a tile inside isolated boxes. Added procedural connected graphics for all four surface transport-belt tiers, pipes/infinity pipes, heat pipes/heat interfaces, stone walls, gates and the surface side of pipe-to-ground.
- Belts have two lanes, tier colors and flow arrows in all four directions. A single side input produces a corner when there is no rear input; rear input or both side inputs produces a straight receiver with side-loading connections. Mixed tiers connect. Neighbors pointing away, diagonal neighbors and unrelated entities cannot force a corner. Side-loading adapters remove the narrow ground seam between an incoming belt and a straight receiver's side rail.
- Pipes, heat pipes and walls derive arms from compatible facing ports, keeping fluid, heat and wall networks distinct. Pipe-to-ground exposes only its rotated surface port; walls connect to gates only along the gate's axis. Runs, corners and junctions remain continuous without optional sprites.
- Generated compact fixed default-fluid/heat port metadata for 23 prototypes from the supplied ignored dump. Includes pumps, valves, tanks, boilers/generators, drills, reactors and heat exchangers. Rotate ports around each footprint, including per-orientation port positions. Ordinary buildings receive adapters only at connected ports and retain their existing footprint/sprite rendering. Recipe-dependent fluid boxes, underground/linked connections and non-default fluid-category ports are excluded.
- Topology is derived from document entities when rendering, with indexed neighbor/port lookup. Placement, movement, rotation, deletion, undo/redo and restored saves update the graphics without storing connection fields, migrating saves or changing collision rules. Selection, camera and sprite fallback behavior remain in place.
- Updated requirements, README, entity-catalog scope and the inspector hint. Reviewed screenshots of [four belt tiers](docs/screenshots/connected-belts.png) and [pipe/heat/wall networks](docs/screenshots/connected-networks.png); screenshots use synthetic or missing optional icons and procedural graphics. Original Factorio graphics/raw data remain ignored.

### Validation

- `npm.cmd test`: **314 tests passed across nine files** after the side-loading seam correction. Adds topology tests for four belt directions, both curve orientations, rear-input priority, both side inputs, mixed tiers, incompatible/away/diagonal neighbors, and edits without mutation. Fluid/heat/wall tests exercise all 16 neighbor arrangements, oriented endpoints/gates, machine ports, editing and integer boundary positions for every generated port in every supported direction.
- `npm.cmd run lint`: **passed** after the final application and test changes.
- `npm.cmd run test:e2e`: **29 Chromium workflows passed in 4.3 minutes** after the side-loading seam correction. Five new workflows inspect actual WebGL screenshot pixels for continuous belt seams in all four directions/tiers and at zoom, corners and side loading after rotation/movement/deletion/history/reload, pipe/heat/wall runs and junctions with missing assets, fixed pump ports and gate-axis rotation. All 24 existing editor, persistence/browser-restart, selection, routing and startup/recovery workflows passed.
- `npm.cmd run build`: **passed**, including strict application/browser-spec TypeScript checks and the production bundle. Vite emitted its existing timing advisory for copying the large local public-asset set; no build errors remain.
- `git diff --check`: **passed** after the completed application/test changes. Staged whitespace checks are repeated before each local commit.
- Earlier validation: the initial browser fixture selected the first substring match for `pipe`, which was `heat-pipe`; changed the test helper to choose the exact prototype display name/footprint. The corrected four-test targeted run passed. An initial full suite passed **29 workflows**, then an added seam pixel assertion reproduced a remaining side-loading gap (ground RGB 23/28/30). Added the side connection adapters and retained the stricter regression assertion; final validation includes this correction.

### Board, manual review and boundaries

- Inspected the actual Status field/options on **NazarOps / Frontend issues / project #11**, added #61 and moved it from **Backlog to In Progress before implementation**. Verified the resulting status through GitHub CLI, including after the issue title/scope update. No unrelated statuses changed. #61 stays In Progress while awaiting local review.
- Renamed the local branch to reflect pipes/walls as well as belts and removed its inherited `origin/master` upstream. No branch or commit is published, no PR is created and no issue is closed before user approval under `AGENTS.md`.
- Manual testing: run `npm run dev`, enter `/editor`, place adjacent transport belts and use R to change flow direction. Check long runs, a corner, a side input plus rear input, removal/Undo and save/reload. Try pipe, heat-pipe and wall runs/corners/junctions, rotate a gate or pipe-to-ground beside them, and place pipes at pump/tank ports. Confirm selection and zoom/pan still work.
- Connection graphics use simplified procedural artwork rather than the game's full world sprite sheets. Recipe-dependent ports, splitters/loaders/underground belt topology, underground pairing, electrical wires and production/fluid/heat simulation remain unimplemented. Exact game-version/import-export compatibility, other browser engines, user manual acceptance and the existing milestone acceptance gaps remain open. This change does not claim full in-game fidelity or milestone completion.
- Local topology foundation commit: `3834f61` — `feat(editor): define compatible entity connection topology` (Refs: #61). The renderer, browser regression checks, documentation and screenshots are committed in the local follow-up; publication remains subject to the user's manual review/approval.
- Local renderer commit: `4ba9ccf` — `fix(editor): render continuous connected entity graphics` (Refs: #61). Final log review then exposed Pixi's deprecation warning for attaching gate/pipe-to-ground details to a Graphics object. Moved those details to their owning Container without changing geometry and added a console-deprecation assertion to all five connection workflows. **All five affected Chromium workflows passed again in 56.2 seconds**, and **lint/build passed again**. The full 29-workflow run and 314 unit/component/storage tests above preceded this scene-parenting cleanup; pure topology and other application behavior were unchanged.

### User review correction: preserve original artwork

- The user reported that the connected entities looked like fallbacks instead of actual Factorio sprites. Confirmed that the new renderer branches bypassed the loaded textures unconditionally. Replacing available artwork was an implementation assumption and was rejected during local review; the earlier procedural-only implementation is not accepted as the final visual requirement. Updated #61 and the requirements/entity-catalog documentation accordingly. The user does not currently have an installation folder; the supplied 64×64 artwork remains available locally.
- On the same local `fix/61-connected-entities` branch, render each available original sprite above the continuous connection geometry at 90% of a tile. Belt icons point east in the supplied files, so orient them to the stored flow direction. Preserve all neighbor/port rules and schematic-only fallback for individual missing images. Neither original image files nor cache contents/keys were changed; cached sprites work after refresh without clearing site data or blueprints.
- `npm.cmd test`: **314 tests passed across nine files**. `npm.cmd run lint`: **passed**. `npm.cmd run build`: **passed**, including strict TypeScript checks and the production bundle; only the existing public-asset-copy timing advisory remained.
- `npm.cmd run test:e2e -- e2e/connections.spec.ts`: **seven Chromium workflows passed in 1.1 minutes**. Two new regression workflows assert that all 11 connected prototype variants display the supplied texture on initial startup and cached restoration with zero additional sprite requests, and that a missing pipe image causes schematic-only rendering for that pipe while the available belt artwork stays visible. The five existing seam/topology/edit/history/reload/gate/port checks still pass, with clean Pixi console output. The first mixed-asset test queried an alert, but startup warnings intentionally use status; corrected the fixture to the existing accessible role, and the complete seven-workflow run passed. Broader browser workflows were not rerun for this texture-layer correction; their preceding 29-workflow result is recorded above.
- Captured and reviewed a real-asset Chromium preview with 26 placed belts/pipes/heat pipes/walls/gate and no page errors at local ignored `test-results/sprite-preservation-local.png`. Original graphics remain ignored, including the preview. Kept the committed fallback example screenshots and clarified their captions instead of committing magenta synthetic-fixture images or the original artwork.
- #61 remains **In Progress** on NazarOps / Frontend issues / project #11, verified before this correction. No unrelated issue status changed. The correction remains local for manual user testing/approval; no publication, PR, merge or issue closure is authorized by the reported visual problem.
- Manual review: refresh the editor using the existing sprite cache, check original art on belts/pipes/heat pipes/walls and endpoints, then check adjacent runs, corners, rotation, Undo and reload. The original assets are inventory icons; exact in-game straight/corner world artwork still requires world sprite sheets. The connection geometry beneath these icons remains simplified, and the other documented simulation/underground/recipe boundaries remain open.

## Catalog artwork alignment and boiler pipes — 2026-12-01

Continued the appropriate local `fix/61-connected-entities` branch at `8cd85dc` for the user's review corrections to #61. The initial tracked working tree was clean; the user's untracked `src/assets/example.jpg` was inspected and preserved without modification or staging. Read the current requirements, coding/architecture/testing guides and relevant frontend backlog. Created [#62](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/62) for the newly requested catalog-wide artwork audit, supporting [#61](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/61), #11/#12/#13/#15/#41. The user's follow-up explicitly included pipes and boiler connections. Traceability: FR-06/FR-07/FR-08/FR-10/FR-12/FR-13, US-02, NFR-01/NFR-02/NFR-08/NFR-09. This remains the same dependent local task, not a new independent branch from master.

### Inspection and implementation

- Inspected the example and all **118 original icons**, in three native and three north-aligned contact sheets. **103** have transparent padding, **23** represent rectangular footprints, and all supplied images are 64 × 64. The previous renderer drew ordinary entities into a 79% square and connected entities into a 90% square. These artificial insets caused the reported belt spacing; the square rendering and incorrect source pose also hid the second splitter lane. The logical splitter footprint already rotated correctly.
- Added a common pure layout calculation and reviewed source-pose metadata. All four splitter tiers use their west-facing source arrows correctly: North/South render 2 × 1 and East/West render 1 × 2. Reviewed explicit arrow/long-axis corrections for belts, underground/linked belts, valves, pumps, generators and turrets. Ambiguous unmarked inventory poses retain the documented north convention rather than implying full game world frames.
- Compute visible alpha bounds from every decoded image, including images restored from IndexedDB. Crop texture views, remove artificial insets and use nearest sampling so transparent pixels outside cropped frames do not bleed into shared edges. Original image files, cached blobs/keys, stored entity positions/directions, footprints and collision rules are unchanged. Fully empty artwork follows the missing-sprite recovery path. Renderer-owned cropped textures are released without destroying shared image sources.
- Rectangular icons fit their entire rotated footprint; ordinary square-footprint icons preserve their proportions and remain centered (including narrow poles). Surface belt and fluid-pipe artwork fills its tile. Straight pipe/infinity-pipe and heat-pipe artwork chooses a network axis from facing neighbors, without introducing manual rotation or changing the saved direction of fixed nodes. Curves/junctions still use the existing derived connection geometry beneath the supplied art.
- Verified the boiler's supplied fixed port geometry: facing North, water joins the west/east sides of the rear row and steam joins the middle tile of the north edge. All three ports rotate with the footprint; pipes beside other edge tiles stay disconnected. Added unit/browser checks for all four boiler orientations and an inspector hint describing water/steam attachment. Fluid-flow, production and pipe contents are not simulated.
- Added the [complete 118-entity artwork audit](docs/entity-artwork-audit.md), a reproducible `node scripts/audit-entity-artwork.mjs --write-report` diagnostic and updated requirements/catalog/README guidance. Native/aligned contact sheets and metadata are generated under ignored `test-results/artwork-audit/`. Original assets and the user's example are not included in commits.

### Actual validation

- Final `npm.cmd test`: **446 tests passed across ten files**, including all-prototype layout properties for 118 prototypes × four direction inputs, alpha-border/fringe/empty-art handling, splitter source orientation, pipe-axis selection and exact boiler port matching. The 132 added cases extend the previous 314-test suite.
- Final `npm.cmd run lint`: **passed**. Final `npm.cmd run build`: **passed**, including strict application/browser-spec TypeScript checks and the production bundle. Only Vite's existing timing advisory for copying the large local public-asset set remained.
- Final `npm.cmd run test:e2e`: **36 Chromium workflows passed in 5.2 minutes**. New coverage checks asymmetric transparent-margin belt and pipe artwork at tile seams, actual source-flow/lane colors, zoom/pan, all splitter tiers/directions, hit testing in the second lane, deletion/Undo/reload, all 19 other rectangular types in 73 supported UI rotations, and correct/incorrect boiler pipe attachments in every orientation. The four splitter tiers add 16 more rectangular states, covering all 23 rectangle prototypes. All 31 prior editing, artwork/cache, IndexedDB/browser-restart, routing, selection and startup/recovery workflows passed as part of this final run.
- Earlier browser evidence: the first 11-workflow targeted run passed ten workflows, while the strict belt seam pixel assertion exposed linear texture sampling of transparent pixels outside the crop. Nearest sampling fixed that regression; the stricter belt and pipe seam checks then both passed. The first 36-workflow run passed 35 workflows, but the catalog case had 55 unavailable sprite fixtures after the shared 15-second asset deadline while a separate original-asset preview browser competed with the automated run. Reused one CPU-backed pixel-inspection canvas with explicit clearing instead of creating many readback targets, retained the same network deadline, strengthened fixture startup to require the expected asset availability, and separated the manual preview from the final full automated run. The complete successful run above includes these corrections; failed intermediate runs are not claimed as passing.
- `git diff --check`: **passed** after final application/test/documentation changes; staged whitespace checks are also required before each local commit. No original assets or user example are staged.
- Captured and reviewed actual-original-art UI scenes with **36 entities** for belts/splitters and **16 entities** for pipes/two boiler orientations, with no page errors or Pixi deprecation warnings. Local previews: `test-results/alignment-preview/belts-splitters.png` and `test-results/alignment-preview/pipes-boilers.png`. These remain ignored, alongside the original graphics. Reviewed and included the distributable [colored two-lane splitter fixture](docs/screenshots/artwork-splitter-alignment.png), with documented lane/output colors and direction columns.

### Board and manual review

- Inspected Status options on **NazarOps / Frontend issues / project #11**, added #62 and moved it from **Backlog to In Progress before implementation**. Verified that #61 and #62 are both **In Progress**; no unrelated project status changed. Both stay In Progress while awaiting local review. No push, PR, merge or issue closure has been performed.
- Manual review: refresh `/editor` using existing cached sprites, place adjacent belt/pipe runs and inspect the supplied example's spacing. Check splitter tiers facing East/West (two vertical lane tiles), then North/South (two horizontal tiles), selection through either lane, rotation, Undo and reload. Place pipes at the boiler's side water ports and forward steam outlet, rotate the boiler before placing surrounding pipes, and check that other edge tiles do not receive a connection. Check representative pumps, engines, combinators, loaders, turrets and fixed machines. Existing saves do not require migration or site-data clearing.
- The artwork is still the supplied inventory-icon set, normalized for layout footprints. Rectangular fitting intentionally adapts icon aspect ratios; exact game world corners, junction frames, animations, recipe-dependent ports, underground pairing and fluid simulation remain outside this correction. Other browser engines and user manual acceptance remain unverified. Neither V1 milestone nor the broader #11/#27 acceptance work is declared complete.
- Local implementation commit: `7897865` — `fix(editor): align artwork with rotated entity footprints` (Refs: #61, #62). Audit documentation, the reproducible inspection script and reviewed synthetic screenshot follow in a separate local commit. The user-provided `src/assets/example.jpg` remains untracked and untouched; publication still awaits manual user review/approval.

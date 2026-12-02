# Entity artwork alignment audit

Inspected on 2026-12-01 for [#62](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/62), supporting [#61](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/61). Every one of the **118 supplied icons** was decoded and inspected in native and north-aligned contact sheets. All images are 64 × 64; **103 have transparent padding** and **23 prototypes have rectangular footprints**.

The previous renderer imposed a 79% square for ordinary artwork and a 90% square for connected artwork. That caused visible belt gaps and hid the second tile of rectangular machines. Splitter icons contain west-facing arrows and vertically stacked lanes, so their source orientation also differed from the north-facing 2 × 1 logical footprint.

## Rendering rules

- Inspect alpha bounds on every decoded image, including images restored from IndexedDB. Alpha below 8/255 is treated as fringe. Crop the texture view; original images and cached blobs are unchanged. Fully empty artwork uses the normal missing-art fallback.
- Use nearest texture sampling so transparent pixels just outside a cropped frame do not bleed into shared tile edges under zoom/pan.
- Fit surface belts and fluid-pipe nodes to their whole tile, and rectangular entity icons to the full rotated footprint. Remove the artificial 79%/90% inset. Keep ordinary square-footprint icons in proportion, including narrow poles, and center all art in the actual footprint.
- Correct explicit arrow/long-axis source poses using [entityArtwork.ts](../src/features/editor/domain/entityArtwork.ts). Default unmarked inventory poses retain the north convention rather than guessing extra game directions; ordinary fixed art remains upright. Straight pipes and heat pipes choose a horizontal/vertical artwork axis from their connections without changing stored direction. Source pose is a rendering convention for these icons, not a change to stored entity direction.
- Splitters face N/S across two horizontal tiles and E/W across two vertical tiles. Selection, collision and port geometry retain the existing logical footprints. Boiler water/steam ports remain separate fixed port positions, rotated together with the boiler; matching pipes join the actual port tile only.
- The supplied files are inventory icons. Normalizing them to rectangular layout footprints intentionally adapts their aspect ratio; this is not full world-sprite fidelity. Exact corner/junction/animation frames still require world sprite sheets. No installation folder or clearing of saved data is required for these corrections.

## Complete catalog review

Visible bounds are source-pixel x, y; width × height. Fit is either full footprint or proportional containment. N/E/S/W describes the reviewed source pose before rotating to the requested document direction. Unmarked poses explicitly say convention.

| Prototype | North footprint | Visible source bounds | Source pose | Fit |
|---|---|---|---|---|
| `transport-belt` | 1 × 1 | 1, 1; 63 × 63 | E | footprint |
| `fast-transport-belt` | 1 × 1 | 1, 1; 63 × 63 | E | footprint |
| `express-transport-belt` | 1 × 1 | 1, 1; 63 × 63 | E | footprint |
| `turbo-transport-belt` | 1 × 1 | 1, 1; 63 × 63 | E | footprint |
| `underground-belt` | 1 × 1 | 6, 0; 51 × 64 | E | contain |
| `fast-underground-belt` | 1 × 1 | 6, 0; 51 × 64 | E | contain |
| `express-underground-belt` | 1 × 1 | 6, 0; 51 × 64 | E | contain |
| `turbo-underground-belt` | 1 × 1 | 6, 0; 51 × 64 | E | contain |
| `splitter` | 2 × 1 | 8, 0; 44 × 64 | W | footprint |
| `fast-splitter` | 2 × 1 | 8, 0; 44 × 64 | W | footprint |
| `express-splitter` | 2 × 1 | 8, 0; 44 × 64 | W | footprint |
| `turbo-splitter` | 2 × 1 | 8, 0; 44 × 64 | W | footprint |
| `lane-splitter` | 1 × 1 | 8, 0; 55 × 64 | W | contain |
| `inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `fast-inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `long-handed-inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `burner-inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `bulk-inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `stack-inserter` | 1 × 1 | 2, 9; 61 × 52 | N convention | contain |
| `roboport` | 4 × 4 | 0, 0; 64 × 64 | Upright | contain |
| `assembling-machine-1` | 3 × 3 | 1, 3; 61 × 57 | Upright | contain |
| `assembling-machine-2` | 3 × 3 | 1, 3; 62 × 57 | Upright | contain |
| `assembling-machine-3` | 3 × 3 | 1, 2; 62 × 58 | Upright | contain |
| `oil-refinery` | 5 × 5 | 0, 0; 64 × 64 | N convention | contain |
| `chemical-plant` | 3 × 3 | 0, 0; 64 × 64 | N convention | contain |
| `centrifuge` | 3 × 3 | 0, 0; 64 × 64 | Upright | contain |
| `biochamber` | 3 × 3 | 3, 0; 56 × 64 | Upright | contain |
| `crusher` | 2 × 3 | 0, 0; 64 × 64 | N convention | footprint |
| `foundry` | 5 × 5 | 7, 0; 57 × 64 | Upright | contain |
| `captive-biter-spawner` | 5 × 5 | 0, 0; 64 × 64 | Upright | contain |
| `electromagnetic-plant` | 4 × 4 | 0, 0; 64 × 64 | Upright | contain |
| `cryogenic-plant` | 5 × 5 | 0, 1; 64 × 63 | Upright | contain |
| `stone-furnace` | 2 × 2 | 5, 0; 54 × 64 | Upright | contain |
| `electric-furnace` | 3 × 3 | 1, 0; 62 × 64 | Upright | contain |
| `steel-furnace` | 2 × 2 | 5, 0; 53 × 64 | Upright | contain |
| `recycler` | 2 × 4 | 2, 1; 60 × 63 | N convention | footprint |
| `electric-mining-drill` | 3 × 3 | 3, 0; 58 × 64 | N convention | contain |
| `burner-mining-drill` | 2 × 2 | 0, 0; 64 × 64 | N convention | contain |
| `pumpjack` | 3 × 3 | 1, 0; 60 × 60 | N convention | contain |
| `big-mining-drill` | 5 × 5 | 0, 0; 64 × 64 | N convention | contain |
| `lab` | 3 × 3 | 1, 5; 62 × 56 | Upright | contain |
| `biolab` | 5 × 5 | 1, 0; 62 × 64 | Upright | contain |
| `beacon` | 3 × 3 | 1, 0; 62 × 63 | Upright | contain |
| `rocket-silo` | 9 × 9 | 0, 0; 64 × 64 | Upright | contain |
| `agricultural-tower` | 3 × 3 | 0, 0; 64 × 63 | Upright | contain |
| `wooden-chest` | 1 × 1 | 6, 2; 53 × 62 | Upright | contain |
| `iron-chest` | 1 × 1 | 4, 3; 56 × 60 | Upright | contain |
| `steel-chest` | 1 × 1 | 5, 1; 55 × 63 | Upright | contain |
| `bottomless-chest` | 1 × 1 | 5, 1; 55 × 63 | Upright | contain |
| `passive-provider-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `active-provider-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `storage-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `buffer-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `requester-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `cargo-landing-pad` | 8 × 8 | 0, 0; 64 × 64 | Upright | contain |
| `small-electric-pole` | 1 × 1 | 17, 0; 33 × 64 | Upright | contain |
| `big-electric-pole` | 2 × 2 | 6, 0; 49 × 63 | Upright | contain |
| `medium-electric-pole` | 1 × 1 | 19, 0; 38 × 64 | Upright | contain |
| `substation` | 2 × 2 | 16, 1; 33 × 63 | Upright | contain |
| `boiler` | 3 × 2 | 1, 0; 62 × 63 | N convention | footprint |
| `heat-exchanger` | 3 × 2 | 1, 0; 62 × 63 | N convention | footprint |
| `steam-engine` | 3 × 5 | 0, 1; 64 × 60 | E | footprint |
| `steam-turbine` | 3 × 5 | 0, 0; 64 × 64 | N convention | footprint |
| `solar-panel` | 3 × 3 | 6, 1; 57 × 63 | Upright | contain |
| `accumulator` | 2 × 2 | 6, 0; 53 × 64 | Upright | contain |
| `nuclear-reactor` | 5 × 5 | 2, 1; 62 × 56 | Upright | contain |
| `heating-tower` | 3 × 3 | 10, 0; 47 × 64 | Upright | contain |
| `heat-pipe` | 1 × 1 | 0, 13; 64 × 37 | Upright | contain |
| `lightning-rod` | 1 × 1 | 18, 0; 27 × 64 | Upright | contain |
| `lightning-collector` | 2 × 2 | 15, 0; 38 × 64 | Upright | contain |
| `fusion-generator` | 3 × 5 | 0, 6; 64 × 51 | E | footprint |
| `fusion-reactor` | 6 × 6 | 0, 0; 64 × 64 | Upright | contain |
| `pipe` | 1 × 1 | 11, 0; 44 × 64 | Upright | footprint |
| `pipe-to-ground` | 1 × 1 | 5, 2; 59 × 58 | W | footprint |
| `pump` | 1 × 2 | 0, 10; 64 × 48 | E | footprint |
| `offshore-pump` | 1 × 1 | 0, 2; 64 × 62 | N convention | contain |
| `storage-tank` | 3 × 3 | 3, 0; 58 × 64 | N convention | contain |
| `one-way-valve` | 1 × 1 | 2, 2; 60 × 60 | E | contain |
| `overflow-valve` | 1 × 1 | 2, 2; 60 × 60 | E | contain |
| `top-up-valve` | 1 × 1 | 2, 2; 60 × 60 | E | contain |
| `stone-wall` | 1 × 1 | 0, 1; 64 × 62 | Upright | contain |
| `gate` | 1 × 1 | 0, 2; 64 × 62 | E | contain |
| `land-mine` | 1 × 1 | 4, 11; 57 × 47 | Upright | contain |
| `gun-turret` | 2 × 2 | 0, 0; 64 × 59 | Upright | contain |
| `railgun-turret` | 3 × 5 | 0, 6; 64 × 52 | W | footprint |
| `rocket-turret` | 3 × 3 | 4, 0; 58 × 64 | Upright | contain |
| `laser-turret` | 2 × 2 | 2, 1; 62 × 63 | Upright | contain |
| `tesla-turret` | 4 × 4 | 0, 0; 59 × 64 | Upright | contain |
| `flamethrower-turret` | 2 × 3 | 1, 0; 61 × 64 | W | footprint |
| `artillery-turret` | 3 × 3 | 1, 4; 62 × 58 | Upright | contain |
| `radar` | 3 × 3 | 3, 1; 59 × 62 | Upright | contain |
| `small-lamp` | 1 × 1 | 2, 4; 61 × 60 | Upright | contain |
| `arithmetic-combinator` | 1 × 2 | 0, 4; 64 × 59 | N convention | footprint |
| `decider-combinator` | 1 × 2 | 0, 4; 64 × 60 | N convention | footprint |
| `constant-combinator` | 1 × 1 | 3, 5; 61 × 59 | N convention | contain |
| `selector-combinator` | 1 × 2 | 0, 4; 64 × 59 | N convention | footprint |
| `programmable-speaker` | 1 × 1 | 1, 8; 61 × 52 | Upright | contain |
| `power-switch` | 2 × 2 | 0, 0; 64 × 63 | Upright | contain |
| `display-panel` | 1 × 1 | 0, 0; 64 × 64 | N convention | contain |
| `space-platform-hub` | 8 × 8 | 0, 0; 64 × 64 | Upright | contain |
| `cargo-bay` | 4 × 4 | 1, 2; 63 × 62 | Upright | contain |
| `landing-pad-unloading-bay` | 4 × 4 | 1, 2; 62 × 60 | Upright | contain |
| `asteroid-collector` | 3 × 3 | 0, 0; 63 × 60 | N convention | contain |
| `thruster` | 4 × 5 | 1, 0; 63 × 64 | Upright | footprint |
| `loader` | 1 × 2 | 12, 0; 37 × 64 | N convention | footprint |
| `fast-loader` | 1 × 2 | 13, 0; 36 × 64 | N convention | footprint |
| `express-loader` | 1 × 2 | 12, 0; 37 × 64 | N convention | footprint |
| `turbo-loader` | 1 × 2 | 12, 0; 37 × 64 | N convention | footprint |
| `linked-belt` | 1 × 1 | 6, 0; 51 × 64 | E | contain |
| `electric-energy-interface` | 2 × 2 | 6, 0; 53 × 64 | Upright | contain |
| `heat-interface` | 1 × 1 | 1, 1; 62 × 62 | Upright | contain |
| `infinity-chest` | 1 × 1 | 3, 0; 61 × 64 | Upright | contain |
| `infinity-pipe` | 1 × 1 | 11, 0; 44 × 64 | Upright | footprint |
| `burner-generator` | 3 × 5 | 0, 1; 64 × 60 | E | footprint |
| `linked-chest` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `proxy-container` | 1 × 1 | 5, 3; 55 × 60 | Upright | contain |
| `simple-entity-with-force` | 1 × 1 | 5, 1; 55 × 63 | Upright | contain |
| `simple-entity-with-owner` | 1 × 1 | 6, 2; 53 × 62 | Upright | contain |

## Reproduce the inspection

Run `node scripts/audit-entity-artwork.mjs --write-report` with the supplied ignored local assets. The script writes native/aligned contact sheets and JSON under ignored `test-results/artwork-audit/`, and refreshes this factual table only when `--write-report` is passed. It does not modify any original graphics or user examples. Automated geometry, browser pixels, persistence and actual-local-asset review results are recorded in [PROGRESS.md](../PROGRESS.md).

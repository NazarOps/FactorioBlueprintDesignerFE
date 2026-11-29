# Editor entity catalog

Requested expansion: [#41](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/41), supporting #7, #12, #13 and #15. Requirements: FR-07 through FR-13 and FR-15 through FR-17. The user explicitly excluded rails and vehicles.

The editor offers **118 building prototypes** from the supplied local sprite set, including Space Age buildings and special sandbox entities. Categories are Logistics, Production, Storage, Power, Fluids, Defense, Circuits, Space and Sandbox. Search accepts display names or prototype names, ignoring capitalization and surrounding whitespace.

The exact prototype names, display names, north-facing tile footprints and rotation capabilities live in [entityDefinitions.ts](../src/features/blueprints/entityDefinitions.ts). This single definition map supplies saved-document validation and editor metadata. Existing saved documents using the original nine prototypes remain readable with the same names, footprints and rotation rules. The IndexedDB schema version is unchanged because the stored record shape is unchanged.

## Scope and placement behavior

- Includes belt/splitter/inserter tiers, assemblers 1/2/3, furnaces, drills, logistic chests, poles, fluid handling, power generation, defense, circuits, space buildings and sandbox buildings present in the local asset dump.
- Excludes rails, signals, rail supports/ramps, vehicles and rolling stock. Mobile robots, plants, trees, enemies, resources, effects, explosions, ghosts and remnants are not building-palette choices.
- Footprints use prototype `tile_width`/`tile_height` when supplied, otherwise the rounded-up collision-box dimensions. Placement uses the existing rectangular tile-overlap rule, rather than game collision layers. Rectangular footprints swap dimensions when rotated.
- Directional layout entities support the editor's four cardinal directions. Additional game orientations (for example diagonal railgun-turret directions) are not represented. Thrusters and fixed buildings remain upright.
- Assemblers 2/3, foundries, biochambers, electromagnetic plants and cryogenic plants remain upright without a configured fluid recipe. Recipe selection and fluid-port orientation are deferred. See the official [assembling machine 2 reference](https://wiki.factorio.com/Assembling_machine_2) for recipe-dependent fluid connections.
- Terrain restrictions, platform-edge requirements, resource placement, fluid/belt connections, underground endpoints, loader modes, circuit settings, inventories, power networks and simulation are not implemented. The palette supports layout planning; it does not validate a functioning factory.
- Sandbox entities are labeled separately; their normal-game availability varies. Their special behavior is not simulated.

This expansion defines the available layout choices. It does not finalize the Factorio game version or establish import/export compatibility; those decisions and Milestone 2 remain open under #7.

## Local assets and regeneration

The palette and canvas use `public/assets/factorio/entity/<prototype>.png`, with category-colored schematic fallbacks when an image is missing. No remote asset request or raw-data dump is needed at runtime.

To regenerate the compact metadata after changing the local assets, provide the ignored `public/assets/factorio/data-raw-dump.json`, `entity-locale.json` and `entity/` images, then run:

```sh
node scripts/generate-entity-catalog.mjs
```

The generator selects buildings from the documented type allowlist only when they have a placement item and a corresponding entity sprite. It writes factual prototype metadata, never original graphics or the raw dump. Review the generated diff and orientation rules when updating an asset set; this command does not infer full game support from the existence of an image.

Run `npm test`, `npm run test:e2e`, `npm run lint` and `npm run build` after regeneration. Tests exercise every listed prototype through schema validation, editor commands and IndexedDB round trips, plus browser checks for filtering, selection, placement, rotation, reload and missing assets.

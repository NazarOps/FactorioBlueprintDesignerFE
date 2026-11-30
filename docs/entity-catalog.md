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
- Connected graphics for surface belts, pipes, heat pipes, walls and oriented gates/pipe-to-ground ports are described below. Terrain restrictions, platform-edge requirements, resource placement, underground pairing, loader modes, circuit settings, inventories, power networks and simulation are not implemented. The palette supports layout planning; it does not validate a functioning factory.
- Sandbox entities are labeled separately; their normal-game availability varies. Their special behavior is not simulated.

This expansion defines the available layout choices. It does not finalize the Factorio game version or establish import/export compatibility; those decisions and Milestone 2 remain open under #7.

## Local assets and regeneration

The palette and canvas use `public/assets/factorio/entity/<prototype>.png`, including connected entity types. Available original artwork is drawn over neighbor-aware connection geometry; only missing artwork produces schematic-only entities. The supplied images are inventory icons, not tileable world sprite sheets. No remote asset request or raw-data dump is needed at runtime. Existing cached sprite blobs remain valid after the rendering correction; no site-data or blueprint clearing is needed.

## Connected graphics

Requested correction: [#61](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/61). Adjacent compatible entities meet at their tile edges, with available original artwork retained. Runs, corners and junctions update after placement, rotation, movement, deletion, undo/redo and saved-work restoration, without adding saved fields or changing collision rules. User review rejected the initial unconditional procedural replacement; that was an implementation assumption, not an approved request to replace the Factorio sprites.

- All four surface belt tiers show two lanes and flow arrows. A single incoming side belt makes a corner when no rear belt feeds the receiver. Rear input or two side inputs leaves the receiving belt straight for side loading. Mixed tiers connect; neighboring belts pointing away and unrelated buildings do not affect corners.
- Pipes/infinity pipes connect to facing default-fluid ports. Heat pipes/heat interfaces use a separate heat network. Stone walls join walls and gates along the gate's axis; diagonals and incompatible networks stay separate. Pipe-to-ground has one rotated surface port; underground links are not inferred.
- [connectionPorts.ts](../src/features/editor/domain/connectionPorts.ts) contains compact fixed ports for 23 prototypes, including pumps, valves, tanks, boilers, generators, drills, reactors and heat exchangers. Ports rotate with their footprint. Pipes connect at the actual port tile rather than anywhere on a building's edge; connected building ports receive visible adapters.
- Connection locations come from the supplied dump. See the official [pipe connection definitions](https://lua-api.factorio.com/latest/types/PipeConnectionDefinition.html), [wall prototype](https://lua-api.factorio.com/latest/prototypes/WallPrototype.html) and [belt prototype data](https://github.com/wube/factorio-data/blob/master/base/prototypes/entity/transport-belts.lua). This uses the existing catalog's four cardinal orientations and does not finalize the V1 game-version decision.
- The supplied 64×64 Factorio artwork stays visible on connected entities at 90% of a tile, above the continuous connection geometry. Belt icon arrows are oriented to the stored flow direction. Graphics beneath the icons remain simplified; exact game world/corner frames require world sprite sheets, which are not supplied and are not currently available from a local installation. Recipe-dependent fluid boxes, special-category/linked ports, belt interactions with splitters/loaders/underground endpoints, electrical wires, throughput and fluid/heat simulation remain deferred. Assemblers and other ordinary buildings keep their existing footprint graphics and spacing.

Regenerate fixed port metadata after replacing the local prototype dump:

```sh
node scripts/generate-connection-ports.mjs
```

The generator excludes recipe-dependent `fluid_boxes`, underground/linked connections and ports without the default fluid category. It writes only compact port facts; the original dump and sprite collection remain ignored.

Fallback connection examples: [four belt tiers](screenshots/connected-belts.png) and [pipes, heat pipes and walls](screenshots/connected-networks.png). These show the schematic-only view when artwork is unavailable; available sprites now appear over this geometry. Original Factorio images remain ignored. A local actual-asset preview is captured under ignored `test-results/` for review.

To regenerate the compact metadata after changing the local assets, provide the ignored `public/assets/factorio/data-raw-dump.json`, `entity-locale.json` and `entity/` images, then run:

```sh
node scripts/generate-entity-catalog.mjs
```

The generator selects buildings from the documented type allowlist only when they have a placement item and a corresponding entity sprite. It writes factual prototype metadata, never original graphics or the raw dump. Review the generated diff and orientation rules when updating an asset set; this command does not infer full game support from the existence of an image.

Run `npm test`, `npm run test:e2e`, `npm run lint` and `npm run build` after regeneration. Tests exercise every listed prototype through schema validation, editor commands and IndexedDB round trips, plus browser checks for filtering, selection, placement, rotation, reload and missing assets.

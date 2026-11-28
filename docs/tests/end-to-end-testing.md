End-to-End Tests

Use Playwright to verify critical user workflows in a real browser.

For Milestone 1, prioritize:

Opening the editor without an existing saved blueprint.

Creating and editing a blueprint.

Placing, rotating, and removing entities.

Automatically saving blueprint changes.

Reloading the application and restoring the saved blueprint.

Verifying that the editor becomes interactive after initialization.

Verifying that loading and persistence failures are handled appropriately.

For Milestone 2, additionally verify:

Importing valid Factorio blueprint strings.

Rejecting invalid or unsupported blueprint strings.

Editing imported blueprints.

Exporting blueprints in a Factorio-compatible format.

Use known valid Factorio blueprint fixtures to verify compatibility. Encoding and decoding round-trip tests alone are insufficient to establish compatibility with Factorio.

Verify canvas rendering, pointer interactions, camera movement, and browser-specific functionality in a real browser rather than relying exclusively on simulated DOM environments.
<p align="center">
  <img src="public/branding/logo.png"
       alt="Factorio Blueprint Maker"
       width="500" />
</p>
<p align="center">
  <a href="https://github.com/NazarOps/FactorioBlueprintDesignerFE/actions/workflows/frontend-ci.yml">
    <img src="https://github.com/NazarOps/FactorioBlueprintDesignerFE/actions/workflows/frontend-ci.yml/badge.svg?branch=master"
         alt="Frontend CI" />
  </a>
</p>
A browser-based blueprint editor for Factorio, designed to let players create, edit, and manage factory layouts without launching the game.

Built with React, TypeScript, PixiJS, Zustand, and Tailwind CSS, the application provides an interactive grid-based editor with automatic local persistence through IndexedDB.

No account or backend connection is required for local editing.

![Editor preview](docs/screenshots/editor-draft.png)

> **Development status:** Milestone 1 is in active development, with core editor functionality and local persistence implemented. Full milestone acceptance is pending. Factorio blueprint import and export are planned for Milestone 2.

## Features

### Blueprint Editor

- Interactive grid-based workspace.
- Searchable palette with 118 building types across nine categories, including Space Age entities.
- Entity placement, selection, movement, rotation, and removal.
- Grid snapping and collision detection.
- Connected transport belts, pipes, heat pipes and walls, with neighbor-aware corners, junctions and fixed machine ports. See the [connection scope](docs/entity-catalog.md#connected-graphics).
- Artwork aligned to visible image bounds and rotated footprints across all 118 entities, including two-lane splitters and boiler water/steam pipe ports. See the [artwork audit](docs/entity-artwork-audit.md).
- Placement previews with visual validation feedback.
- Undo and redo functionality.
- Camera panning, zooming, and layout fitting.
- Entity inspector.
- Keyboard shortcuts.

### Blueprint Management

- Create and manage multiple blueprints.
- Rename, reopen, and delete existing blueprints.
- Automatic local saving through IndexedDB.
- Restore saved blueprints after browser reload or closure.
- Storage error handling and retry functionality.
- Offline editing after the application has loaded.
- Anonymous usage without registration.

### Welcome and navigation

- Welcome screen at `/` with the FBM logo and **Continue as Guest**.
- Login and Register are disabled placeholders for after V1.
- Guest editor at `/editor`, with the existing progress screen, sprite cache and saved workspace restoration.
- Client-side navigation, browser history and refresh preserve local blueprints.
- Navigation waits for pending saves and protects unapplied rename text. Failed saves keep the draft visible with options to stay or retry before continuing; closing or reloading with unsaved changes requests browser confirmation.
- Unknown routes offer links back to welcome or the editor; route errors provide a welcome recovery link.

Production hosting must serve `index.html` for application URLs such as `/editor` and unknown paths, while serving assets normally. Vite development and preview servers provide this SPA fallback. A loaded session can navigate and edit offline; offline first-load support is outside V1.

Screenshots: [welcome](docs/screenshots/welcome-screen.png), [small welcome layout](docs/screenshots/welcome-screen-small.png), [save failure during navigation](docs/screenshots/navigation-save-error.png).

## Tech Stack

| Technology | Purpose |
| --- | --- |
| React | User interface |
| React Router | Guest application routes and navigation protection |
| TypeScript | Type-safe application and domain logic |
| Vite | Development server and build tooling |
| PixiJS | Interactive canvas and entity rendering |
| Zustand | Application state management |
| Tailwind CSS | User interface styling |
| IndexedDB | Local blueprint persistence |
| Vitest | Unit and integration testing |
| fake-indexeddb | IndexedDB integration testing |
| Playwright | End-to-end and browser testing |
| ESLint | Static code analysis |
| GitHub Actions | Automated continuous integration |

React Testing Library and user-event run component interaction checks in jsdom through Vitest.

## Architecture

The frontend follows a feature-oriented architecture inspired by Vertical Slice Architecture, with clear boundaries between rendering, domain logic, state management, and persistence.

```text
src/
├── app/
├── features/
│   ├── blueprints/
│   └── editor/
└── shared/
```

| Module | Responsibility |
| --- | --- |
| `app/` | Application composition and initialization |
| `features/editor/` | Editor commands, interactions, and rendering |
| `features/blueprints/` | Blueprint models, management, and persistence |
| `shared/` | Reusable components and domain-independent infrastructure |

Factorio blueprint serialization will be introduced within its own feature boundary during Milestone 2.

The architecture aims to keep editor domain logic independent of React and PixiJS wherever practical, improving maintainability and testability.

## Getting Started

### Prerequisites

- Node.js 24 LTS (recommended) and npm.
- A current desktop browser with WebGL and IndexedDB enabled.

### Installation

Clone the repository and install its dependencies:

```sh
git clone https://github.com/NazarOps/FactorioBlueprintDesignerFE.git
cd FactorioBlueprintDesignerFE
npm ci
```

Start the development server:

```sh
npm run dev
```

### Factorio Assets

Original Factorio assets can optionally be provided locally under:

```text
public/assets/factorio/entity/
```

Original game sprite collections are excluded from version control.

The editor provides schematic fallbacks when original assets are unavailable. No original game sprite collections are downloaded from remote services by the application.

Startup displays the branding logo and a progress bar for local workspace restoration, sprite preparation and renderer readiness. Status text shows the current task, including `Loading sprites`. Sprite blobs are cached in IndexedDB and reused on later visits, avoiding sprite network requests when the cache is complete. Images are decoded before the editor starts. No minimum loading-screen delay is imposed. Missing or corrupt cache entries are fetched again; missing images and cache-write failures allow schematic editing with visible feedback.

The database upgrades from version 1 to version 2 by adding a separate disposable `assets` store; saved blueprint records are preserved. When replacing bundled sprites or changing the catalog, update `SPRITE_CACHE_KEY` in `src/features/editor/storage/spriteCache.ts` to invalidate cached images. Clearing site data removes both cached images and saved blueprints. Sprite caching does not make the application shell available for offline first-load.

See [Entity catalog](docs/entity-catalog.md) for the building scope, local catalog-generation command and placement limitations. Rails and vehicles remain deferred.

## Keyboard Shortcuts

| Action | Shortcut |
| --- | --- |
| Select / Place | V / B |
| Erase / Pan | E / H |
| Rotate clockwise | R |
| Remove selected entities | Delete / Backspace |
| Undo | Ctrl/Command + Z |
| Redo | Ctrl/Command + Shift + Z |
| Pan | Space + Drag / Middle mouse drag |
| Zoom | Mouse wheel |
| Fit layout | Home |
| Deselect / Cancel drag | Escape |
| Move selected entities | Arrow keys with grid focused |

Keyboard shortcuts do not interfere with typing in form fields.

In Select mode (V), hold left click and drag from empty grid space to box select multiple entities. Footprints overlapping the rectangle are selected, including partially covered buildings. Drag any selected entity to move the group; blocked moves keep the whole group in place. Delete removes the selection and undo restores it in one step. Click an unselected entity to inspect it alone, click empty space or press Escape to clear, and select a single entity to rotate it.

## Local Persistence

Blueprints are automatically saved to IndexedDB within the current browser.

- Saved blueprints survive page reloads and browser closure.
- No account or backend connection is required.
- Storage is isolated to the current browser and application origin.
- Clearing browser site data permanently removes locally stored blueprints.
- Concurrent editing across multiple browser tabs is not currently synchronized.
- Undo and redo history is limited to the current editing session.

Wait for **All changes saved** before closing the application. If a storage operation fails, the in-memory draft is preserved and a retry option is provided.

Cloud backup and cross-device synchronization are not currently available.

## Testing and Validation

The project follows a structured testing strategy covering domain logic, module integration, and browser behavior, with visual regression and performance testing planned for further development.

### Available Validation Commands

Run static code analysis:

```sh
npm run lint
```

Verify the production build:

```sh
npm run build
```

Run unit and integration tests:

```sh
npm test
```

### End-to-End Testing

Install the required Chromium browser:

```sh
npx playwright install chromium
```

Run browser tests:

```sh
npm run test:e2e
```

Current automated tests cover:

- Editor commands and domain logic.
- IndexedDB persistence.
- Canvas interactions.
- Blueprint restoration.
- Offline editing.
- Storage failure recovery.
- Asset fallbacks.
- Browser restart behavior.

Visual regression and performance testing will be expanded as the editor matures.

See the [Testing Documentation](docs/tests/README.md) for testing standards, organization, and validation requirements.

Detailed validation results are maintained in [PROGRESS.md](PROGRESS.md).

### Continuous Integration

GitHub Actions automatically validates changes pushed to `master` and pull requests targeting `master`.

The CI pipeline performs:

- Dependency installation with npm caching.
- ESLint static analysis.
- Unit and integration testing with Vitest.
- Production build verification.
- End-to-end browser testing with Playwright.
- Diagnostic artifact collection when validation fails.

The workflow runs on Ubuntu using Node.js 24 and supports manual execution.

Original Factorio sprite collections are not required for automated validation.

## Roadmap

### Milestone 1 — Interactive Editor and Local Persistence

**Status: In progress**

- [x] Interactive grid-based editor.
- [x] Entity placement, movement, rotation, and removal.
- [x] Blueprint library.
- [x] Automatic IndexedDB persistence.
- [x] Blueprint restoration.
- [x] Initial automated unit, integration, and browser tests.
- [x] Configure frontend continuous integration.
- [x] Implement application routing and welcome screen with guest access (#8).
- [ ] Complete remaining storage behavior improvements.
- [ ] Confirm supported Factorio prototypes and browser compatibility.
- [ ] Complete accessibility and performance verification.
- [ ] Satisfy all milestone acceptance criteria.

### Milestone 2 — Factorio Compatibility

**Status: Planned**

- [ ] Factorio blueprint-string decoding.
- [ ] Blueprint import.
- [ ] Factorio blueprint-string encoding.
- [ ] Blueprint export.
- [ ] Blueprint validation.
- [ ] Compatibility verification against Factorio.

### Future Development — Post-V1

Potential future capabilities include:

- User accounts and authentication.
- Cloud blueprint storage.
- Cross-device synchronization.
- Expanded entity support.
- Mobile support.

Future capabilities are outside the baseline V1 scope.

## Current Limitations

- User authentication and account registration are deferred until after V1.
- Factorio blueprint import and export are not yet implemented.
- The supported entity palette is provisional.
- Exact Factorio version compatibility remains unconfirmed.
- Desktop browser compatibility and performance limits remain under evaluation.
- Offline editing requires the application to have loaded previously.
- The interface is currently designed for desktop editing.

See the [V1 Requirements](docs/Factorio_Blueprint_Designer_V1_Requirements.md) and [GitHub Issues](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues) for detailed scope and remaining work.

## Documentation

| Document | Description |
| --- | --- |
| [V1 Requirements](docs/Factorio_Blueprint_Designer_V1_Requirements.md) | Project scope, milestones, and acceptance criteria |
| [Coding Standards](docs/coding-standards/README.md) | Development conventions |
| [Project Structure](docs/project-structure/README.md) | Architecture and module organization |
| [Tech Stack](docs/tech-stack/README.md) | Technology decisions |
| [Testing Documentation](docs/tests/README.md) | Testing strategy and validation standards |
| [Progress Log](PROGRESS.md) | Implementation progress and validation results |
| [Repository Guidelines](AGENTS.md) | Repository development instructions |
| [Issue Tracker](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues) | Planned work, improvements, and bug reports |

## Contributing

Development follows a requirements-driven and issue-based workflow.

Contributors should review the project requirements, relevant GitHub issues, coding standards, and testing documentation before implementing changes.

Changes should use focused Conventional Commits, reference relevant issues, and include appropriate automated validation.

See [AGENTS.md](AGENTS.md) for the complete development workflow.

## Disclaimer and Asset Attribution

Factorio Blueprint Maker is an unofficial, free, non-commercial fan project.

Factorio, its logo, and associated game artwork are the property of Wube Software Ltd.

Permission has been granted by Wube Software for the use of original Factorio sprites within the free, non-commercial web editor.

Original game sprite collections are excluded from this repository. The project's branding incorporates the Factorio logo.

This project is not affiliated with or endorsed by Wube Software Ltd.

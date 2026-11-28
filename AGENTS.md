# Repository Guidelines

## Project Source of Truth & Priorities

At the start of every Codex session, read [Factorio Blueprint Designer V1 Requirements](docs/Factorio_Blueprint_Designer_V1_Requirements.md) before planning or implementing work. This document is the main source of truth for the frontend client going forward: use it for project guidance, V1 scope, milestone priorities, functional and non-functional requirements, user stories, and release acceptance criteria.

Prioritize Milestone 1 (interactive editor together with automatic IndexedDB persistence) until its acceptance criteria are met, then Milestone 2 (Factorio blueprint import/export). Check the implementation against the requirements and release checklist to identify the next unfinished priority; do not assume a milestone is complete based only on existing UI or documentation. V1 requires both milestones.

Use the requirements document to resolve conflicting scope or priority guidance in other project documentation, while continuing to follow applicable coding and architecture standards. Respect its Must/Should priorities, keep deferred post-V1 features out of baseline V1 work, and treat decisions marked as open as unresolved rather than established requirements. Follow explicit user instructions when they change the agreed scope or priorities.

## Frontend Issue Tracking

Before implementing code, review the [frontend GitHub issues](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues) and read the relevant issues, acceptance criteria and dependencies. Use `gh issue list` / `gh issue view` when available. Match the planned work to existing issue numbers and the requirements document; do not infer completion from an issue title or existing UI. The requirements document and explicit user instructions continue to govern scope when an issue conflicts with them.

When agreed requirements change or introduce work not covered by the backlog, search existing issues to avoid duplicates, then create a new frontend issue for uncovered scope before implementing it. Include the requirement IDs where applicable, the change and its reason, milestone/priority, acceptance criteria, dependencies and verification plan. Link related existing issues. Do not treat unresolved product decisions as approved requirements or create duplicate issues for scope already tracked.

Reference the relevant frontend issues in implementation commits, PR descriptions and `PROGRESS.md`. Use a commit body/footer such as `Refs: #11, #13` for partial or supporting work. Use `Closes #N` only when the entire issue's acceptance criteria are implemented and verified; a first draft or partial contribution must not imply the issue is complete. For another repository's issue, use its full URL or `owner/repository#N`.

Keep `PROGRESS.md` current with implemented behavior, linked issues, actual validation results, remaining acceptance gaps and blockers. Make small, focused, well-documented Conventional Commits rather than one large implementation commit.

## GitHub Access Fallback

If GitHub access or authentication is unavailable, document the limitation and continue using the local requirements document, existing issue references, and PROGRESS.md where sufficient context exists. Do not invent issue numbers, issue contents, or claim that remote issues have been reviewed or updated.

## Project Structure & Module Organization

This Factorio Blueprint Designer frontend currently uses React, TypeScript, and Vite. `src/main.tsx` mounts `src/App.tsx`; styles live in `src/index.css` and `src/App.css`. Bundled images belong in `src/assets/`; static files belong in `public/`. Build output goes to ignored `dist/`.

Read [Coding Standards](docs/coding-standards/README.md), [Project Structure](docs/project-structure/README.md), and [Tech Stack](docs/tech-stack/README.md) before implementing features. The planned layout uses `src/app/` for composition, `src/features/{blueprints,editor,factorio}/` for capabilities, and `src/shared/` for reused, domain-independent code. Create folders as needed. Keep rendering, domain logic, persistence, and serialization separate; shared modules must not import features.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes in TypeScript, and omit unnecessary semicolons. Use `.tsx` for JSX and `.ts` for logic, with `import type` for type-only imports. Prefer named exports for new modules.

Name components/files `PascalCase`, hooks `usePascalCase`, functions/variables `camelCase`, and module constants `UPPER_SNAKE_CASE`. Write new components as arrow functions with named `ComponentProps` types; access values through `props`. Validate untrusted data instead of using `any`.

## Testing Guidelines

Automated testing is an integral part of frontend development. Implement appropriate automated tests alongside new functionality and bug fixes.

Read [Testing Overview](docs/tests/README.md) before implementing or modifying application behavior.

Follow the general testing requirements:

- [Testing Standards](docs/tests/testing-standards.md)
- [Test Organization](docs/tests/test-organization.md)
- [Validation Requirements](docs/tests/validation-requirements.md)

Read the specialized testing documentation relevant to the current task:

- [Unit Testing](docs/tests/unit-testing.md)
- [Integration Testing](docs/tests/integration-testing.md)
- [End-to-End Testing](docs/tests/end-to-end-testing.md)
- [Visual Regression and Performance Testing](docs/tests/visual-regression-and-performance-testing.md)

Load specialized testing documentation selectively according to the affected functionality. Read multiple documents when a change affects multiple testing areas. Avoid loading unrelated documentation unnecessarily.

Use Vitest, React Testing Library, fake-indexeddb, and Playwright as the designated testing stack.

Follow the validation requirements before submitting changes. Record actual validation results, unverified behavior, and blockers in `PROGRESS.md`.

Follow the V1 requirements document for milestone scope, priorities, and release acceptance criteria.

## Build, Test, and Development Commands

- `npm ci`: install dependencies from `package-lock.json`.
- `npm run dev`: start Vite with hot module replacement.
- `npm run lint`: run ESLint's TypeScript, React Hooks, and React Refresh checks.
- `npm run build`: run TypeScript project checks, then generate the production bundle.
- `npm run preview`: serve the built bundle locally.

Consult `package.json` for available testing commands and [Validation Requirements](docs/tests/validation-requirements.md) for mandatory validation checks.

Run lint, build, and relevant automated tests before submitting changes.

No automated formatter is currently configured.

## Commit & Pull Request Guidelines

History contains short descriptive commits and merge PRs; the documented standard is Conventional Commits, e.g. `feat(editor): add entity rotation`. Use branches such as `fix/42-autosave-ordering`, omitting issue numbers when unavailable. Keep commits focused and include lockfile updates for dependency changes.

Commits must reference the relevant frontend issues as described above. PRs should explain behavior, link relevant issues, report validation, and include screenshots for UI changes.

## Assets & Configuration

Keep original Factorio assets under ignored `public/assets/factorio/`. Exclude generated builds and secrets; `VITE_*` variables are public browser configuration.

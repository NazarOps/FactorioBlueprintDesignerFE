Testing Guidelines

Automated testing is an integral part of frontend development. Implement tests alongside new functionality and bug fixes rather than postponing testing until a milestone is complete.

Testing Stack

Use the following testing tools:

Vitest — unit and integration testing.

React Testing Library — React component behavior and user interactions.

fake-indexeddb — IndexedDB persistence integration testing outside a real browser.

Playwright — end-to-end testing, real-browser integration testing, and visual regression testing.

Do not introduce additional testing frameworks that duplicate existing functionality without a justified technical reason.

Current commands

- `npm test`: all colocated `src/**/*.test.ts` and `*.test.tsx` checks. Domain/storage suites run in Node; component suites select jsdom with a file-level environment directive and use React Testing Library/user-event.
- `npm run test:e2e`: Playwright Chromium workflows in the existing `e2e/` directory, including editor, startup and routing checks. The existing location is retained to avoid moving unrelated tests. The configured Vite server uses port 5174.
- `npm run lint` and `npm run build`: lint and strict TypeScript/project checks plus the production bundle. Build also checks the browser specs.

Issue #8 routing coverage includes welcome/disabled authentication, deferred initialization, guest loading, direct editor navigation, refresh, history, offline navigation, unknown routes, pending transactions, unapplied rename text, failed-save retry and native unload confirmation. Component tests also exercise a route error boundary and recovery. The existing GitHub Actions workflow runs `npm ci`, lint, unit/component/storage tests, build and Chromium end-to-end tests.


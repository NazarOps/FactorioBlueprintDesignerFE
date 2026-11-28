Integration Tests

Verify that individual frontend modules and services work correctly together.

Prioritize:

Editor state and persistence integration.

IndexedDB database initialization and schema migrations.

Blueprint creation, retrieval, updating, and deletion.

Automatic saving and restoration of blueprint state.

Autosave ordering and prevention of stale writes.

Application initialization and loading-screen transitions.

Entity selection and editor state updates.

React component interactions with application state.

Storage failures and recovery behavior.

Use fake-indexeddb for fast persistence integration tests. Verify browser-specific behavior, including persistence across page reloads, using real-browser tests.
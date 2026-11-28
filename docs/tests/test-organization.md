Test Organization

Colocate unit and feature-level integration tests with their implementations using *.test.ts and *.test.tsx.

Place cross-feature integration tests under tests/integration/.

Place end-to-end tests under tests/e2e/.

Place visual regression tests under tests/visual/.

Place performance benchmarks under tests/performance/.

Keep reusable test fixtures and utilities separate from production code.

Do not commit generated test reports, screenshots of failed tests, or coverage output. Approved visual regression baseline images may be committed where appropriate.
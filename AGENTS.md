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

### GitHub Project Board Management

Maintaining GitHub Project board statuses is a mandatory part of the development workflow, not an optional administrative task.

Issue references in commits and pull requests do not replace project board status updates.

#### Project Configuration

Use the following GitHub Project for all frontend issue tracking and status management:

- **Owner:** `NazarOps`
- **Project number:** `11`
- **Project name:** `Frontend issues`
- **Project URL:** `https://github.com/users/NazarOps/projects/11`
- **Status field:** `Status`

Always target this project when adding issues or updating their statuses. Do not create a new project or modify unrelated project boards.

Use the configured project owner and number directly instead of rediscovering the project during every session. Retrieve the required project item, field, and status option identifiers through GitHub CLI when needed.

#### Status Transitions

- **Backlog:** Work has been identified but is not ready for implementation.
- **Ready:** Requirements and dependencies are sufficiently defined for implementation.
- **In Progress:** Implementation of the issue has started.
- **In Review:** Implementation is complete, required validation has passed, and a pull request is awaiting review.
- **Done:** All acceptance criteria have been satisfied and the associated changes have been merged into the default branch.

#### Mandatory Workflow

- Use the GitHub Project defined in Project Configuration.
- Inspect the project's available status fields and options rather than assuming their identifiers.
- Ensure relevant issues are added to the project board.
- Move relevant issues to In Progress before beginning implementation.
- Move issues to In Review when their implementation is complete, validation has passed, and a pull request has been opened.
- Return issues to In Progress when additional implementation or corrections are required.
- Move issues to Done only after their acceptance criteria have been satisfied and the associated changes have been merged.
- Do not mark partially implemented issues as Done.
- Do not change the status of unrelated issues.
- Verify that requested project board updates succeeded.
- Include project board status changes in the final task report.

Use the GitHub CLI project commands to inspect and update project items.

If GitHub Project access is unavailable, follow the GitHub Access Fallback rules and explicitly report which status updates could not be performed.

Never silently skip project board management or claim that a status was updated without verification.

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

## Mandatory Git Workflow

These rules apply to every task that modifies repository files, including features, bug fixes, refactoring, tests, documentation, dependency updates, and CI configuration.

### Before Implementation

- Check the current Git branch and working tree status before modifying any files.
- Review the relevant GitHub issue and its acceptance criteria.
- Never implement changes or create commits directly on the default branch (`master`).
- Create a new short-lived branch from the latest default branch when starting a new independent task.
- If an appropriate branch already exists for the current task, continue working on that branch instead of creating another one.
- Do not reuse branches belonging to unrelated tasks.
- Follow the branch naming conventions defined in `docs/coding-standards/README.md`.
- Include the relevant GitHub issue number in the branch name when one exists.
- If no issue exists, follow the issue creation requirements defined in this document before beginning implementation.
- If GitHub access is unavailable, follow the GitHub Access Fallback rules. Do not invent issue numbers.
- Do not overwrite, discard, or move unrelated uncommitted user changes. If existing changes prevent safe branch creation or switching, stop and report the blocker.

### Before Committing

- Verify that the current branch is appropriate for the task and follows the required naming convention.
- Never commit directly to `master`.
- Review the staged changes and ensure they belong to the current task.
- Run the required validation commands.
- Follow Conventional Commits and include relevant issue references.
- Update `PROGRESS.md` when required.
- Do not bypass Git hooks, validation requirements, or repository protection rules.

### Before Completing a Task

Report:

- The current branch name.
- The related GitHub issue number, if available.
- The changes implemented.
- The validation commands executed and their results.
- Any remaining blockers or unverified requirements.
- The commit hash and message, if a commit was created.

Branch creation and branch verification are mandatory steps, not optional recommendations. Do not wait for the user to explicitly request them.

### Mandatory Local Review and Publication Approval

All repository changes must remain local until the user has manually reviewed and approved them. Application behavior changes must be manually tested by the user before approval.

#### Before User Approval

The agent must:

- Create and work on the appropriate local feature branch.
- Complete implementation and required automated validation locally.
- Create focused local commits following the documented commit conventions.
- Report implementation changes, validation results, branch name and local commit hashes.
- Provide instructions for manually testing or reviewing the changes.
- Stop and wait for the user's approval.

Before receiving user approval, the agent must not:

- Execute `git push`.
- Publish local branches or commits to a remote repository.
- Create or update pull requests.
- Merge branches remotely.
- Publish tags or releases.
- Close implementation issues.

Successful automated validation does not constitute user approval.

Authorization to implement a feature or create a local commit does not imply authorization to push changes.

#### User Approval

Approval must be interpreted from the context and meaning of the user's response. No specific keyword, command or exact phrase is required.

Responses such as "looks good", "everything works", "I've tested it and it works", or equivalent expressions of acceptance following local testing or review constitute approval to publish the reviewed changes.

If the user's response is ambiguous, ask for clarification before publishing.

#### After User Approval

Once the user has approved the locally reviewed changes, the agent must:

- Push the approved local commits to the appropriate remote feature branch.
- Continue the documented pull request and GitHub Project board workflow.
- Report publication results and any remaining validation failures or blockers.

No additional push confirmation is required once the user has clearly approved the reviewed changes.

Approval applies only to the reviewed changes. Subsequent implementation changes require another local review and approval before publication.

Approval to publish changes does not automatically authorize merging a pull request into the default branch, publishing tags or releases, or manually closing implementation issues.

#### GitHub Project Board Integration

Required issue-tracking and GitHub Project board updates remain permitted before publication.

Issues must remain In Progress while awaiting local user review.

Transition to In Review only after user approval, successful publication, required validation and pull request creation.

Transition to Done only when all mandatory acceptance criteria have been satisfied and the implementation has been merged into the default branch.

## Commit & Pull Request Guidelines

History contains short descriptive commits and merge PRs; the documented standard is Conventional Commits, e.g. `feat(editor): add entity rotation`. Use branches such as `fix/42-autosave-ordering`, omitting issue numbers when unavailable. Keep commits focused and include lockfile updates for dependency changes.

Commits must reference the relevant frontend issues as described above. PRs should explain behavior, link relevant issues, report validation, and include screenshots for UI changes.

## Assets & Configuration

Keep original Factorio assets under ignored `public/assets/factorio/`. Exclude generated builds and secrets; `VITE_*` variables are public browser configuration.

# Web interface instructions

The local web interface is a Lit and TypeScript app bundled with esbuild into
`frontend/app/web/static/app.js`, which the Python package serves.

Read `frontend/web/FRONTEND_DESIGN.md` before changing behavior. It is the interaction
contract (ordering, caching, freshness, refresh and error behavior); keep it in
step with the implementation and its tests.

## Commands

Run from `frontend/web/` with Node.js 24 and the pnpm version pinned in `package.json`:

- `pnpm install --frozen-lockfile`
- `pnpm lint && pnpm format:check`
- `pnpm test` (Vitest)
- `pnpm test:e2e` (builds, then runs Playwright)
- `pnpm perf` (builds, then measures live-events rendering; see
  `docs/notes/web-live-events-performance.md`)
- `pnpm build` (type-checks and regenerates `../app/web/static/app.js`)
- `pnpm dev` (rebuilds the bundle on every source change, unminified with
  inline sourcemaps; run `uv run axis web` alongside it and reload the page).
  It skips type checking, and its output must not be committed: run
  `pnpm build` before committing.

## Rules

- Never edit `frontend/app/web/static/app.js` by hand. Rebuild it with `pnpm build` and
  commit the regenerated bundle with the source change; CI fails when the
  committed bundle differs from a fresh build. Git shows the bundle without a
  line diff; resolve a merge conflict in it by finishing the merge of the
  sources and running `pnpm build` again.
- Commit `pnpm-lock.yaml` when it changes. Keep the pnpm release-age and trust
  policies enabled; only esbuild may run an install script.
- Put read ordering, cancellation, cache, and error/retry combinations in Vitest
  controller tests. Keep Playwright tests to browser integration: rendering,
  navigation, focus, dialogs, and user actions. Add them to the matching
  `tests/e2e/<feature>.spec.js`, using the mocked server in
  `tests/e2e/helpers.js`.
- Add each new view or dialog to `SCREENS` in `tests/e2e/screens.js`.
  `screens.spec.js` opens them all in light and dark mode and at phone width,
  and checks axe and the design rules that can be measured. Keep new theme
  colors within the contrast limits that `tests/theme-tokens.test.ts` checks.
- When a design rule is added or changed and it can be measured, add it to one
  of the tests under "Checks" in `FRONTEND_DESIGN.md`. Never exempt one view
  from a check to get it green: change the view, or the rule for all views.
- After a visual change, look at it; the tests do not see an unstyled button.
  This saves a picture of every screen:
  `SCREENSHOTS=<folder> pnpm exec playwright test tests/e2e/screens.spec.js`
- When a WebSocket command or response changes, update
  `frontend/web/tests/fixtures/websocket.json`; both Python and TypeScript tests check it.
  `intercom.json` and `call_service.json` beside it have the methods of a device service
  and what it answers; a Python test compares them with the server.
- Web-only needs (extra event fields, formatting, timestamps) belong in
  `frontend/app/web/` or `frontend/app/application/`, never in the device library.

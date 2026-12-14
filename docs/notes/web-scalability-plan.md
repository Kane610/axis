# Web interface scalability plan

December 2026. Tracked by the `feat/web-safety-net` pull request and its
successors.

## Goals

- Keep the interface responsive, especially while live events stream in.
- Make new features, particularly new interface views, cheaper to add.
- Allow the server to run on one machine and the browser on another.

`uv run axis web` without new options must behave exactly as before: it
listens only on `127.0.0.1` over plain HTTP, reuses the saved access token,
prints the same access link, and applies the same Host and Origin checks.
Remote access is opt-in. The device library and its event path are not changed.

## Findings that motivate the plan

- Every controller asks the root `axis-app` element to re-render, so any change
  re-renders every open feature. With the live-events log open, each event
  copies the 1,000-event history and serializes and re-lays out every entry.
- `app.ts` passes long callback lists to the feature controllers, and
  `device-views-view.ts` decides per-interface behavior with about 54 checks
  against interface names, scattered through the file.
- `server.py` holds every WebSocket command in one 113 KB module.
- Cross-tab updates use `BroadcastChannel`, which does not reach browsers on
  other machines.
- The server accepts only `127.0.0.1`, without TLS.

## Plan

Each item is a pull request, or a commit in a shared pull request for small
items. Sizes: S is under a day, M is a few days, L is a week or more.

### Phase 1: Safety net and measurements

1. Mark the bundle as generated and excluded from diffs (S).
2. Live-events performance test with a recorded baseline (S).
3. `pnpm dev`: an esbuild watch build with sourcemaps (S).
4. Split `web/tests/app.spec.js` by feature with a shared mock-server helper (M).
5. A test that guards the default `axis web` startup behavior (S).

### Phase 2: Live-events performance

1. Fixed-size history, events formatted once, keyed rendering, and at most one
   update per animation frame (M).
2. Only if needed after measuring: the event log as its own element (M). Not
   needed: after item 1 the log keeps up at 50 events per second without long
   tasks (see [web-live-events-performance.md](web-live-events-performance.md)).

### Phase 3: Server structure

1. Split `server.py` by feature without changing behavior or imports (L).

### Phase 4: Frontend shell

1. Shared typed app state in place of controller callback lists (M).
2. Named conditions in `render()`, and focus targets owned by features (M).

### Phase 5: Interface presentation

1. One frontend table entry per interface for its details dialog, replacing
   the checks of interface names spread through `device-views-view.ts` (M).

Changed during implementation: the plan was to have the server describe
interfaces and to move I/O port, PIR, mDNS-SD, and temperature control rules
into Python. The server already enforces every port and PIR write rule; the
frontend repeats only the field options and editability to build its forms.
Moving them would change the WebSocket responses, cached interface data, and
the browser-test fakes for little gain, so the table stays in the frontend and
the rules stay where they are enforced.

### Phase 6: Opt-in remote access

1. Server-pushed change notifications in place of `BroadcastChannel` (M).
2. `--bind` and allowed origins, defaulting to the current behavior (M).
3. TLS, built in or through a reverse proxy (M). Open decision.
4. `axis web --rotate-token` (S).
5. Large uploads over slow links (S).
6. Security review and deployment documentation (M).

## Not planned

A bundle size budget, static file compression, generated TypeScript command
types, write locks across clients, server-enforced read-before-write rules,
version ordering in Python, shared live events on the server, separate
elements for applications and interfaces, building the bundle at packaging
time, and full login sessions. Removing Web Awesome is deferred until the
dependency causes trouble.

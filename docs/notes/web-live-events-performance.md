# Live-events performance

December 2026. Measured for the web scalability plan
([web-scalability-plan.md](web-scalability-plan.md)), Phase 1.

## How to measure

Run `pnpm perf` in `app/frontend/`. It builds the bundle and runs
`app/frontend/tests/perf/live-events.perf.js` in headless Chromium against the mocked
server, with the All events log open:

- **Burst:** 1,000 events sent at once. Time until the newest is rendered.
- **Steady:** 50 events per second for 10 seconds with a full history. Time
  the log lags behind after the last event is sent.

Both record long tasks (main-thread work over 50 ms) and gaps between
animation frames. Absolute numbers depend on the machine; compare runs on the
same machine.

## Baseline

Before Phase 2, on a Linux development machine:

| Scenario | Result | Long tasks | Max frame gap | Frames over 50 ms |
| --- | --- | --- | --- | --- |
| Burst of 1,000 | Rendered after 49.6 s | 438, 30.7 s total | 217 ms | 341 of 369 |
| 50/s for 10 s | Still 38.8 s behind | 500, 44.2 s total | 233 ms | 255 of 257 |

Each event costs about 88 ms of main-thread work with a full log: the whole
app re-renders, the history is copied, and all 1,000 entries are serialized
again and re-laid out. The interface cannot keep up with 50 events per second
and draws about four frames per second while events arrive.

## After Phase 2

Events are formatted once when they arrive, the history is trimmed in place,
renders are batched to one per animation frame, the log is keyed by event
sequence, and off-screen rows skip layout with `content-visibility`. Same
machine and scenarios:

| Scenario | Result | Long tasks | Max frame gap | Frames over 50 ms |
| --- | --- | --- | --- | --- |
| Burst of 1,000 | Rendered after 0.8 s | None | 83 ms | 2 of 35 |
| 50/s for 10 s | Caught up | None | 33 ms | 0 of 658 |

The steady scenario reports about 1 s to catch up, which is the test's own
sending loop running past 10 seconds; with no long tasks and no frame gap over
33 ms, the page keeps up at about 60 frames per second. Moving the event log
into its own element (Phase 2, item 2) is not needed.

## After per-source summaries

The log rows became one-line `<details>` rows that expand to JSON, and each
event also updates a per-source summary. Same scenarios, two runs each against
`master` on the same machine:

| Scenario | Branch | `master` |
| --- | --- | --- |
| Burst of 1,000, rendered after | 859–878 ms | 835–848 ms |
| Burst, long tasks | None | None |
| Burst, max frame gap | 100–133 ms | 67 ms |
| 50/s for 10 s | Caught up, max frame gap 33 ms | Same |

The burst settles about 30 ms later with a longer single frame; steady
streaming is unchanged.

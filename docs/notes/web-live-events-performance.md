# Live-events performance

December 2026. Measured for the web scalability plan
([web-scalability-plan.md](web-scalability-plan.md)), Phase 1.

## How to measure

Run `pnpm perf` in `web/`. It builds the bundle and runs
`web/tests/perf/live-events.perf.js` in headless Chromium against the mocked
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

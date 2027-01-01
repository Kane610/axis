# Live-events performance

December 2026. Measured for the web scalability plan
([web-scalability-plan.md](web-scalability-plan.md)), Phase 1.

## How to measure

Run `pnpm perf` in `frontend/web/`. It builds the bundle and runs
`frontend/web/tests/perf/live-events.perf.js` in headless Chromium against the mocked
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

Events are formatted once when they arrive, the history is replaced with each
event (copying 1,000 entries is cheap next to rendering them), renders are
batched to one per animation frame, the log is keyed by event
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

## After the shared styles

December 2026. The views got one set of shared styles, where containers space
their content. The first version did that with `> :where(* + *)`. The selector
matches nothing in the log, but with it in the stylesheet every new event made
the browser restyle all rows. `:not(:first-child)` selects the same elements
without that cost. Three to four runs each on the same machine:

| Steady, 50/s for 10 s | Before | With `* + *` | With `:not(:first-child)` |
| --- | --- | --- | --- |
| Style | 1,718–1,755 ms | 6,755–6,880 ms | 1,738–1,785 ms |
| Layout | 1,053–1,076 ms | 805–834 ms | 1,090–1,097 ms |
| Main-thread tasks | 8,985–9,063 ms | 11,027–11,148 ms | 9,024–9,133 ms |

The page kept up at this rate in all three, so no browser test noticed.
`tests/design-rules.test.ts` rejects the selector. Run `pnpm perf` after a
change to styles that the whole application shares.

## Pilot: the events view as its own element

December 2026. A pilot for separate feature elements (option B in the
frontend design discussion), tried where the application redraws most
often. `axis-events-panel` and `axis-event-log` subscribe to the events
controller, so a batch of new events redraws only them; the application
redraws only when the stream opens, closes, changes state, or receives its
first event.

`pnpm perf` now also records main-thread time from the Chrome DevTools
Protocol. Three runs each on the same machine, `master` against the
pilot:

| Steady, 50/s for 10 s | `master` | Pilot |
| --- | --- | --- |
| Main-thread tasks | 8,548–8,787 ms | 8,353–8,629 ms |
| Layout | 1,011–1,039 ms | 857–874 ms |
| Style | 1,570–1,628 ms | 1,577–1,631 ms |
| Script | 44–50 ms | 45–53 ms |
| Max frame gap | 17–33 ms | 17–33 ms |

| Burst of 1,000 | `master` | Pilot |
| --- | --- | --- |
| Rendered after | 888–906 ms | 876–912 ms |
| Max frame gap | 133–150 ms | 83–133 ms |
| Script | 28–38 ms | 19–23 ms |

Redrawing the rest of the application costs little: Lit compares its
templates in well under a millisecond per frame and changes nothing in the
page. Layout drops by about 15 percent; total main-thread time by about
2 percent, within the spread between runs. Most of the time goes to style,
layout and painting of the event log itself, which an element does not
change.

Decision: the pilot was reverted. The elements added a second way to
redraw the page, a dialog that has to open itself, and a subscription for
everything each element reads, without a measurable gain. Features keep
rendering into the one application element. If the event log needs to get
faster, work on the log's own style and layout cost.

/**
 * Lets only the latest of overlapping requests apply its result.
 *
 * A view can start a read again, or close, before an earlier read answers.
 * start() returns a check to call when the answer arrives: it stays true
 * until a later start() or cancel(), so a late answer is dropped instead of
 * replacing newer data.
 */
export class LatestRequest {
  private generation = 0;

  /** Start a request; the returned check is true while it is the latest. */
  start(): () => boolean {
    const generation = ++this.generation;
    return () => generation === this.generation;
  }

  /**
   * Check the latest request without starting one, for a write that must
   * not cancel the reads in flight; the check is true until the next
   * start() or cancel().
   */
  watch(): () => boolean {
    const generation = this.generation;
    return () => generation === this.generation;
  }

  /** Make every started request stale, as when its view closes. */
  cancel(): void {
    this.generation++;
  }
}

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

/**
 * One LatestRequest per key, for reads ordered separately per view or result:
 * a new read of one key leaves the reads of other keys current.
 */
export class LatestRequests<K> {
  private readonly requests = new Map<K, LatestRequest>();

  /** Start a request for the key; the check is true while it is the latest. */
  start(key: K): () => boolean {
    let request = this.requests.get(key);
    if (!request) {
      request = new LatestRequest();
      this.requests.set(key, request);
    }
    return request.start();
  }

  /** Make the key's started requests stale. */
  cancel(key: K): void {
    this.requests.get(key)?.cancel();
  }

  /** Make the started requests of every key stale. */
  cancelAll(): void {
    for (const request of this.requests.values()) request.cancel();
  }

  /** The keys that have started a request. */
  keys(): IterableIterator<K> {
    return this.requests.keys();
  }
}

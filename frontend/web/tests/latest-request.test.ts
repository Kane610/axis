import { expect, test } from "vitest";
import { LatestRequest } from "../src/controllers/latest-request";

test("only the latest started request stays current", () => {
  const requests = new LatestRequest();
  const first = requests.start();
  expect(first()).toBe(true);
  const second = requests.start();
  expect(first()).toBe(false);
  expect(second()).toBe(true);
});

test("cancel makes every started request stale", () => {
  const requests = new LatestRequest();
  const current = requests.start();
  requests.cancel();
  expect(current()).toBe(false);
  expect(requests.start()()).toBe(true);
});

test("separate helpers do not affect each other", () => {
  const settings = new LatestRequest();
  const catalog = new LatestRequest();
  const read = settings.start();
  catalog.start();
  catalog.cancel();
  expect(read()).toBe(true);
});

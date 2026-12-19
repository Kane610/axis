import { expect, test } from "vitest";
import {
  LatestRequest,
  LatestRequests,
} from "../src/controllers/latest-request";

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

test("watch follows the latest request without replacing it", () => {
  const requests = new LatestRequest();
  const read = requests.start();
  const write = requests.watch();
  expect(read()).toBe(true);
  expect(write()).toBe(true);
  requests.cancel();
  expect(write()).toBe(false);
});

test("a later start makes a watched check stale", () => {
  const requests = new LatestRequest();
  const read = requests.start();
  const poll = requests.watch();
  expect(read()).toBe(true);
  const next = requests.start();
  expect(poll()).toBe(false);
  expect(next()).toBe(true);
});

test("keyed requests are ordered separately per key", () => {
  const requests = new LatestRequests<string>();
  const health = requests.start("Health");
  const apis = requests.start("APIs");
  const newerHealth = requests.start("Health");
  expect(health()).toBe(false);
  expect(newerHealth()).toBe(true);
  expect(apis()).toBe(true);
  requests.cancel("APIs");
  requests.cancel("Interfaces");
  expect(apis()).toBe(false);
  expect(newerHealth()).toBe(true);
  expect([...requests.keys()]).toEqual(["Health", "APIs"]);
});

test("cancelAll makes every key's requests stale", () => {
  const requests = new LatestRequests<string>();
  const health = requests.start("Health");
  const apis = requests.start("APIs");
  requests.cancelAll();
  expect(health()).toBe(false);
  expect(apis()).toBe(false);
  expect(requests.start("Health")()).toBe(true);
});

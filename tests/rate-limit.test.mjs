import { test } from "node:test";
import assert from "node:assert/strict";
import { limitRequest } from "../utils/rateLimit.ts";

test("rejects requests beyond the limit and resets after expiry", () => {
  assert.equal(limitRequest("192.0.2.1", "test", 2, 1000), 0);
  assert.equal(limitRequest("192.0.2.1", "test", 2, 1000), 0);
  assert.equal(limitRequest("192.0.2.1", "test", 2, 1000), 60);
  assert.equal(limitRequest("192.0.2.1", "test", 2, 61000), 0);
  assert.equal(limitRequest(null, "shared", 1, 1000), 0);
  assert.equal(limitRequest("invalid", "shared", 1, 1000), 60);
});

test("allows a request after expiry before the next cleanup", () => {
  assert.equal(limitRequest("192.0.2.1", "cleanup-tick", 1, 200000), 0);
  assert.equal(limitRequest("192.0.2.1", "expired-record", 1, 250000), 0);
  assert.equal(limitRequest("192.0.2.1", "expired-record", 1, 250000), 60);
  assert.equal(limitRequest("192.0.2.1", "cleanup-tick", 1, 300000), 0);
  assert.equal(limitRequest("192.0.2.1", "expired-record", 1, 310001), 0);
  assert.equal(limitRequest("192.0.2.1", "expired-record", 1, 310001), 60);
});

test("cleans expired records and evicts the oldest record when full", () => {
  for (let index = 0; index < 10000; index += 1) {
    assert.equal(limitRequest("192.0.2.1", `capacity-${index}`, 1, 1000), 0);
  }
  assert.equal(limitRequest("192.0.2.1", "capacity-0", 1, 61001), 0);
  assert.equal(limitRequest("198.51.100.1", "capacity-new", 1, 61001), 0);
  for (let index = 0; index < 10000; index += 1) {
    assert.equal(limitRequest("192.0.2.1", `full-${index}`, 1, 62001), 0);
  }
  assert.equal(limitRequest("198.51.100.1", "after-full", 1, 62001), 0);
  assert.equal(limitRequest("192.0.2.1", "full-0", 1, 62001), 0);
});

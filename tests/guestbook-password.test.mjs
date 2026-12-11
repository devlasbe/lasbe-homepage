import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { hashPassword, verifyPassword } from "../app/api/guestbook/password.ts";

test("verifies legacy and salted passwords", async () => {
  const password = " legacy password ";
  const legacy = createHash("sha256").update(password).digest("hex");
  const current = await hashPassword(password);
  assert.equal(await verifyPassword(password, legacy), true);
  assert.equal(await verifyPassword(password, current), true);
  assert.equal(await verifyPassword("wrong", legacy), false);
  assert.equal(await verifyPassword("wrong", current), false);
});

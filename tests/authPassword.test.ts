import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  normalizeUsername,
  validateUsernameAndPassword,
  verifyPassword,
} from "../src/server/services/passwordAuthService.ts";

test("Password Auth: hashes with scrypt, verifies via timingSafeEqual, and validates inputs", () => {
  assert.equal(normalizeUsername("  Test_User01 "), "test_user01");
  assert.ok(validateUsernameAndPassword("ab", "123456"));
  assert.ok(validateUsernameAndPassword("valid_user", "123"));
  assert.equal(validateUsernameAndPassword("test_user01", "Pass123456"), null);

  const stored = hashPassword("Pass123456");
  assert.ok(stored.includes(":"));
  assert.equal(verifyPassword("Pass123456", stored), true);
  assert.equal(verifyPassword("WrongPassword", stored), false);
  assert.equal(verifyPassword("Pass123456", "malformed-hash"), false);
});

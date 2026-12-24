import test from "node:test";
import assert from "node:assert/strict";
import { COGNITIVE_DEBT_HIGH_RISK_THRESHOLD } from "../src/lib/cognitiveDebt.ts";
import {
  loadLearnerPathPreference,
  saveLearnerPathPreference,
} from "../src/lib/learnerPathPreference.ts";
import {
  captureReferralAttributionFromUrl,
  formatReferralAttributionTag,
  getStoredReferralAttribution,
} from "../src/lib/referralAttribution.ts";
import { evaluateAdminBootstrapCheck } from "../src/server/auth.ts";
import {
  hashPassword,
  normalizeUsername,
  validateUsernameAndPassword,
  verifyPassword,
} from "../src/server/services/passwordAuthService.ts";
import {
  getSessionSigningSecret,
  signToken,
  verifyToken,
} from "../src/server/services/tokenService.ts";

// 20 username & password validation tests
const VALID_USERNAMES = [
  "alice_01",
  "bob-dev",
  "charlie123",
  "immanuel_zhu",
  "user_a_b_c",
  "  TrimmedUser01  ",
  "dev99",
  "quant_lead",
  "geo_builder",
  "spec_master",
];

for (const raw of VALID_USERNAMES) {
  test(`[Auth/Validation] accepts valid username "${raw.trim()}"`, () => {
    const norm = normalizeUsername(raw);
    assert.equal(norm, raw.trim().toLowerCase());
    assert.equal(validateUsernameAndPassword(norm, "StrongPass2026!"), null);
  });
}

const INVALID_CREDS: Array<[string, string]> = [
  ["ab", "StrongPass2026!"],
  ["", "StrongPass2026!"],
  ["bad user", "StrongPass2026!"],
  ["bad$user", "StrongPass2026!"],
  ["user@example.com", "123"],
  ["sql';--", "StrongPass2026!"],
  ["valid_user", "123"],
  ["valid_user", ""],
  ["valid_user", "12345"],
  ["a".repeat(70), "StrongPass2026!"],
  ["<script>", "StrongPass2026!"],
];

for (const [idx, [user, pass]] of INVALID_CREDS.entries()) {
  test(`[Auth/Validation] rejects invalid credential pair #${idx}`, () => {
    assert.ok(validateUsernameAndPassword(user, pass) !== null);
  });
}

// 20 scrypt hash & verify tests
const PASSWORDS = [
  "SimplePass123",
  "中文密码测试2026!",
  "P@ssw0rd!#$%^&*()",
  "very-long-passphrase-with-many-words-and-numbers-1234567890",
  "   leading-trailing-spaces   ",
  "emoji-🔐-test-2026",
  "a1b2c3d4e5f6",
  "SpecDrivenControlPlane99",
  "00000000",
  "Z".repeat(64),
];

for (const [idx, pw] of PASSWORDS.entries()) {
  test(`[Auth/Scrypt] hashPassword + verifyPassword succeeds for sample #${idx}`, () => {
    const h1 = hashPassword(pw);
    const h2 = hashPassword(pw);
    assert.notEqual(h1, h2);
    assert.equal(verifyPassword(pw, h1), true);
    assert.equal(verifyPassword(pw, h2), true);
  });

  test(`[Auth/Scrypt] verifyPassword rejects wrong/corrupted hash for sample #${idx}`, () => {
    const h = hashPassword(pw);
    assert.equal(verifyPassword(`${pw}x`, h), false);
    assert.equal(verifyPassword("", h), false);
    assert.equal(verifyPassword(pw, "corrupt"), false);
  });
}

// 20 Session token sign & verify tests
for (let i = 0; i < 10; i += 1) {
  const payload = { userId: 1000 + i, email: `user${i}@example.com` };
  test(`[Auth/Token] signToken encodes valid 3-part HS256 JWT for user #${i}`, () => {
    const token = signToken(payload);
    const parts = token.split(".");
    assert.equal(parts.length, 3);
    const decoded = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as {
      userId: number;
      email: string;
      exp: number;
    };
    assert.equal(decoded.userId, payload.userId);
    assert.equal(decoded.email, payload.email);
    assert.ok(decoded.exp > Math.floor(Date.now() / 1000));
  });

  test(`[Auth/Token] verifyToken rejects tampered/malformed/DB-less tokens for user #${i}`, async () => {
    const token = signToken(payload);
    const parts = token.split(".");
    const tamperedSig = `${parts[0]}.${parts[1]}.${parts[2] ? "A" + parts[2].slice(1) : "tamper"}`;
    assert.equal(await verifyToken(tamperedSig), null);
    assert.equal(await verifyToken(""), null);
    assert.equal(await verifyToken("not.a.valid.jwt.token"), null);
  });
}

// 15 Admin bootstrap policy tests
const ADMIN_CASES: Array<{
  desc: string;
  input: Parameters<typeof evaluateAdminBootstrapCheck>[0];
  allowed: boolean;
}> = [
  {
    desc: "valid token with matching email",
    input: {
      userEmail: "admin@example.com",
      providedToken: "secret-123",
      env: { ADMIN_BOOTSTRAP_TOKEN: "secret-123", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: true,
  },
  {
    desc: "valid token with case-insensitive email",
    input: {
      userEmail: "ADMIN@Example.com",
      providedToken: "secret-123",
      env: { ADMIN_BOOTSTRAP_TOKEN: "secret-123", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: true,
  },
  {
    desc: "wrong token rejected",
    input: {
      userEmail: "admin@example.com",
      providedToken: "wrong",
      env: { ADMIN_BOOTSTRAP_TOKEN: "secret-123", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "missing token rejected when configured",
    input: {
      userEmail: "admin@example.com",
      providedToken: "",
      env: { ADMIN_BOOTSTRAP_TOKEN: "secret-123", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "non-whitelisted email rejected",
    input: {
      userEmail: "intruder@example.com",
      providedToken: "secret-123",
      env: { ADMIN_BOOTSTRAP_TOKEN: "secret-123", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "prod without token rejects non-admin email",
    input: {
      userEmail: "other@example.com",
      env: { ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "prod without token or email rejects",
    input: {
      userEmail: "admin@example.com",
      env: { NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "dev without token allows",
    input: {
      userEmail: "dev@example.com",
      env: { NODE_ENV: "development" },
    },
    allowed: true,
  },
  {
    desc: "comma-separated ADMIN_EMAIL matches second entry",
    input: {
      userEmail: "second@example.com",
      providedToken: "tok",
      env: { ADMIN_BOOTSTRAP_TOKEN: "tok", ADMIN_EMAIL: "first@example.com, second@example.com", NODE_ENV: "production" },
    },
    allowed: true,
  },
  {
    desc: "token with whitespace trimmed matches",
    input: {
      userEmail: "admin@example.com",
      providedToken: "  tok  ",
      env: { ADMIN_BOOTSTRAP_TOKEN: "tok", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: true,
  },
  {
    desc: "empty userEmail rejected when ADMIN_EMAIL set",
    input: {
      userEmail: "",
      providedToken: "tok",
      env: { ADMIN_BOOTSTRAP_TOKEN: "tok", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "token length mismatch rejected",
    input: {
      userEmail: "admin@example.com",
      providedToken: "tok-longer",
      env: { ADMIN_BOOTSTRAP_TOKEN: "tok", ADMIN_EMAIL: "admin@example.com", NODE_ENV: "production" },
    },
    allowed: false,
  },
  {
    desc: "dev with ADMIN_EMAIL whitelist rejects outsider",
    input: {
      userEmail: "outsider@example.com",
      env: { ADMIN_EMAIL: "admin@example.com", NODE_ENV: "development" },
    },
    allowed: false,
  },
  {
    desc: "dev with ADMIN_EMAIL whitelist allows listed email",
    input: {
      userEmail: "admin@example.com",
      env: { ADMIN_EMAIL: "admin@example.com", NODE_ENV: "development" },
    },
    allowed: true,
  },
  {
    desc: "token set without ADMIN_EMAIL allows valid token",
    input: {
      userEmail: "anyone@example.com",
      providedToken: "tok",
      env: { ADMIN_BOOTSTRAP_TOKEN: "tok", NODE_ENV: "production" },
    },
    allowed: true,
  },
];

for (const c of ADMIN_CASES) {
  test(`[Auth/AdminBootstrap] ${c.desc}`, () => {
    const res = evaluateAdminBootstrapCheck(c.input);
    assert.equal(res.allowed, c.allowed);
  });
}

// 15 Misc lib & secret invariants (20 + 20 + 20 + 15 + 15 = 90 tests)
test("[Auth/Secret] getSessionSigningSecret returns non-empty string", () => {
  assert.ok(getSessionSigningSecret().length >= 16);
});

test("[CognitiveDebt] threshold is strictly 0.55", () => {
  assert.equal(COGNITIVE_DEBT_HIGH_RISK_THRESHOLD, 0.55);
});

for (const pref of ["all", "beginner", "builder", "architect", "geo"] as const) {
  test(`[Lib/LearnerPref] safe in Node without window (${pref})`, () => {
    saveLearnerPathPreference(pref as never);
    const loaded = loadLearnerPathPreference();
    assert.ok(typeof loaded === "string");
  });
}

for (let i = 0; i < 8; i += 1) {
  test(`[Lib/Referral] safe in Node without window/location #${i}`, () => {
    assert.equal(captureReferralAttributionFromUrl(), null);
    assert.equal(getStoredReferralAttribution(), null);
    assert.equal(typeof formatReferralAttributionTag(), "string");
  });
}

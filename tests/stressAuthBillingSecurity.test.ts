import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { AccessPolicy } from "../src/lib/accessPolicy.ts";
import { verifyWebhookSignature } from "../src/server/services/billingService.ts";
import {
  hashPhoneOtpCode,
  maskPhoneNumber,
  normalizePhoneNumber,
  verifyPhoneOtpHash,
} from "../src/server/services/phoneOtpService.ts";
import {
  buildCspPolicy,
  isProductionRuntime,
  resolveCspMode,
} from "../src/server/middleware/securityHeaders.ts";

// 20 phone normalization tests
const VALID_PHONES: Array<[string, string]> = [
  ["13800138000", "+8613800138000"],
  ["+86 138 0013 8000", "+8613800138000"],
  ["+86-139-1234-5678", "+8613912345678"],
  ["8613912345678", "+8613912345678"],
  ["+14155552671", "+14155552671"],
  ["+6591234567", "+6591234567"],
  ["+447911123456", "+447911123456"],
  ["15011112222", "+8615011112222"],
  ["18699998888", "+8618699998888"],
  ["+819012345678", "+819012345678"],
];

for (const [raw, expected] of VALID_PHONES) {
  test(`[Auth/Phone] normalizePhoneNumber("${raw}") -> "${expected}"`, () => {
    assert.equal(normalizePhoneNumber(raw), expected);
    const masked = maskPhoneNumber(expected);
    assert.ok(masked.includes("****"));
  });
}

const INVALID_PHONES = [
  "",
  "123",
  "abc123456",
  "12800138000",
  "+0123456789",
  "1380013800",
  "138001380001",
  "+8612800138000",
  "   ",
  "++8613800138000",
];

for (const bad of INVALID_PHONES) {
  test(`[Auth/Phone] normalizePhoneNumber("${bad}") rejects invalid input`, () => {
    assert.equal(normalizePhoneNumber(bad), null);
  });
}

// 20 OTP hash & verify tests
for (let i = 0; i < 10; i += 1) {
  const phone = `+861380013800${i}`;
  const code = String(100000 + i * 11111).slice(0, 6);
  test(`[Auth/OTP] hashPhoneOtpCode + verifyPhoneOtpHash succeeds for case #${i}`, () => {
    const hash = hashPhoneOtpCode(phone, code);
    assert.equal(verifyPhoneOtpHash(phone, code, hash), true);
  });

  test(`[Auth/OTP] verifyPhoneOtpHash rejects wrong code/phone/tamper for case #${i}`, () => {
    const hash = hashPhoneOtpCode(phone, code);
    assert.equal(verifyPhoneOtpHash(phone, "000000", hash), false);
    assert.equal(verifyPhoneOtpHash("+8613999999999", code, hash), false);
    assert.equal(verifyPhoneOtpHash(phone, code, "tampered:hash"), false);
  });
}

// 25 AccessPolicy matrix tests
const MODULES = ["m1", "m2", "m3", "m7", "m13-eng", "m13-gov"];
for (const mod of MODULES) {
  test(`[Access] guest policy on "${mod}" allows only m1`, () => {
    const policy = AccessPolicy.from({ hasPaidAccess: false, unlockedModuleIds: [] });
    assert.equal(policy.canAccessModule(mod), mod === "m1");
    if (mod !== "m1") {
      assert.ok(policy.lockReason(mod).length > 0);
    }
  });

  test(`[Access] staff policy bypasses lock on "${mod}"`, () => {
    const policy = AccessPolicy.from({ isStaff: true, hasPaidAccess: false });
    assert.equal(policy.canAccessModule(mod), true);
    assert.equal(policy.lockReason(mod), "");
  });

  test(`[Access] all_access paid policy unlocks "${mod}"`, () => {
    const policy = AccessPolicy.from({ hasPaidAccess: true, accessTier: "all_access" });
    assert.equal(policy.canAccessModule(mod), true);
  });
}

for (const mod of ["m2", "m7", "m13-eng", "m13-gov"]) {
  test(`[Access] single_course only unlocks explicit unlockedModuleIds for "${mod}"`, () => {
    const policy = AccessPolicy.from({
      hasPaidAccess: true,
      accessTier: "single_course",
      unlockedModuleIds: [mod.toUpperCase()],
    });
    assert.equal(policy.canAccessModule(mod), true);
    assert.equal(policy.canAccessModule("m9"), false);
  });
}

test("[Access] case-insensitive M1 always unlocked for anonymous", () => {
  assert.equal(AccessPolicy.from({}).canAccessModule("M1"), true);
});

test("[Access] lockReason returns empty string when unlocked", () => {
  assert.equal(AccessPolicy.from({ hasPaidAccess: true }).lockReason("m5"), "");
});

test("[Access] lockReason returns Chinese prompt when locked", () => {
  assert.match(AccessPolicy.from({}).lockReason("m5"), /权益/);
});

// 15 Webhook HMAC tests
const SECRET = "test-webhook-secret-2026";
for (let i = 0; i < 5; i += 1) {
  const payload = JSON.stringify({ event: "order.paid", orderId: `ord-${i}`, amount: 100 + i });
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");

  test(`[Billing/Webhook] valid signature passes for payload #${i}`, () => {
    const prev = process.env.PAYMENT_WEBHOOK_SECRET;
    process.env.PAYMENT_WEBHOOK_SECRET = SECRET;
    try {
      assert.equal(verifyWebhookSignature(payload, sig), true);
    } finally {
      process.env.PAYMENT_WEBHOOK_SECRET = prev;
    }
  });

  test(`[Billing/Webhook] tampered payload fails for payload #${i}`, () => {
    const prev = process.env.PAYMENT_WEBHOOK_SECRET;
    process.env.PAYMENT_WEBHOOK_SECRET = SECRET;
    try {
      const tampered = JSON.stringify({ event: "order.paid", orderId: `ord-${i}`, amount: 0 });
      assert.equal(verifyWebhookSignature(tampered, sig), false);
    } finally {
      process.env.PAYMENT_WEBHOOK_SECRET = prev;
    }
  });

  test(`[Billing/Webhook] wrong secret or empty sig fails for payload #${i}`, () => {
    const prev = process.env.PAYMENT_WEBHOOK_SECRET;
    process.env.PAYMENT_WEBHOOK_SECRET = "wrong-secret";
    try {
      assert.equal(verifyWebhookSignature(payload, sig), false);
      assert.equal(verifyWebhookSignature(payload, undefined), false);
    } finally {
      process.env.PAYMENT_WEBHOOK_SECRET = prev;
    }
  });
}

// 20 CSP & Security Headers tests (20 + 20 + 25 + 15 + 20 = 100 tests)
for (const envPair of [
  { NODE_ENV: "production" },
  { VERCEL_ENV: "production" },
  { NODE_ENV: "production", CSP_MODE: "enforce" },
] as NodeJS.ProcessEnv[]) {
  test(`[Security/CSP] production env resolves enforce mode (${JSON.stringify(envPair)})`, () => {
    assert.equal(isProductionRuntime(envPair), true);
    assert.equal(resolveCspMode(envPair), "enforce");
    const policy = buildCspPolicy({ dev: false, mode: "enforce" });
    assert.ok(policy.includes("object-src 'none'"));
    assert.ok(policy.includes("frame-ancestors 'none'"));
    assert.ok(policy.includes("upgrade-insecure-requests"));
  });
}

for (const envPair of [
  { NODE_ENV: "development" },
  { VERCEL_ENV: "preview" },
  { NODE_ENV: "production", CSP_MODE: "report-only" },
] as NodeJS.ProcessEnv[]) {
  test(`[Security/CSP] non-enforce env resolves report-only without upgrade-insecure-requests (${JSON.stringify(envPair)})`, () => {
    assert.equal(resolveCspMode(envPair), "report-only");
    const policy = buildCspPolicy({
      dev: envPair.NODE_ENV === "development",
      includeUpgradeInsecureRequests: false,
    });
    assert.equal(policy.includes("upgrade-insecure-requests"), false);
  });
}

test("[Security/CSP] test NODE_ENV resolves report-only mode", () => {
  assert.equal(resolveCspMode({ NODE_ENV: "test" }), "report-only");
});

for (let i = 0; i < 12; i += 1) {
  const dev = i % 2 === 0;
  const mode = i % 3 === 0 ? "enforce" : "report-only";
  test(`[Security/CSP] buildCspPolicy invariant #${i} (dev=${dev}, mode=${mode})`, () => {
    const policy = buildCspPolicy({ dev, reportUri: "/api/csp-report", includeUpgradeInsecureRequests: mode === "enforce" && !dev });
    assert.ok(policy.includes("default-src 'self'"));
    assert.ok(policy.includes("base-uri 'self'"));
    assert.ok(policy.includes("report-uri /api/csp-report"));
    if (dev) {
      assert.ok(policy.includes("'unsafe-eval'"));
    } else {
      assert.equal(policy.includes("'unsafe-eval'"), false);
    }
  });
}

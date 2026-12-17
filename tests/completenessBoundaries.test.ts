import assert from "node:assert/strict";
import test from "node:test";
import { updateBktPosterior } from "../src/data/livingCourseware.ts";
import { resolveAuthFromHeader } from "../src/server/auth.ts";
import { compileLectureMarkdown } from "../src/server/services/lectureMdCompiler.ts";
import { runDeterministicStaticAudit } from "../src/server/services/staticAuditService.ts";
import { checkSimpleRateLimit } from "../src/server/utils/simpleRateLimit.ts";

test("TC-201~204: BKT posterior converges cleanly and handles extreme guess/slip parameters", () => {
  let pUp = 0.25;
  for (let i = 0; i < 10; i++) {
    const next = updateBktPosterior({
      pKnow: pUp,
      pLearn: 0.2,
      pGuess: 0.2,
      pSlip: 0.1,
      correct: true,
    });
    assert.ok(Number.isFinite(next) && next > 0 && next < 1);
    assert.ok(next >= pUp);
    pUp = next;
  }

  let pDown = 0.85;
  for (let i = 0; i < 10; i++) {
    const next = updateBktPosterior({
      pKnow: pDown,
      pLearn: 0.05,
      pGuess: 0.2,
      pSlip: 0.1,
      correct: false,
    });
    assert.ok(Number.isFinite(next) && next > 0 && next < 1);
    pDown = next;
  }
  assert.ok(pDown < 0.85);

  const extreme = updateBktPosterior({
    pKnow: 0,
    pLearn: 0,
    pGuess: 0,
    pSlip: 0,
    correct: true,
  });
  assert.ok(Number.isFinite(extreme) && extreme > 0 && extreme < 1);
});

test("TC-256~257: lectureMdCompiler rejects missing frontmatter cleanly and handles unclosed code fences without ReDoS", () => {
  assert.throws(() => compileLectureMarkdown(""), /missing YAML frontmatter/i);

  const unclosed = "---\nmoduleId: m1\ntitle: Test\n---\n\n# 标题\n\n```ts\nconst x = 1;\n// unclosed fence";
  const start = performance.now();
  const unclosedOut = compileLectureMarkdown(unclosed);
  const elapsedMs = performance.now() - start;
  assert.ok(unclosedOut && typeof unclosedOut === "object");
  assert.ok(elapsedMs < 500, `unclosed fence took too long: ${elapsedMs}ms`);
});

test("TC-298: staticAuditService scans 50KB code payload within 200ms", () => {
  const chunk = "export function add(a: number, b: number) { return a + b; }\n";
  const payload = chunk.repeat(900); // > 50KB
  assert.ok(payload.length > 50_000);

  const start = performance.now();
  const res = runDeterministicStaticAudit({
    moduleId: "m1",
    codeOrArtifactText: payload,
  });
  const elapsedMs = performance.now() - start;
  assert.ok(typeof res.passed === "boolean");
  assert.ok(elapsedMs < 200, `static audit took ${elapsedMs.toFixed(1)}ms (>200ms)`);
});

test("TC-033: resolveAuthFromHeader fast-rejects malformed JWT without Firebase network latency", async () => {
  const start = performance.now();
  const ctx = await resolveAuthFromHeader("Bearer tampered.invalid.token");
  const elapsedMs = performance.now() - start;
  assert.equal(ctx, null);
  assert.ok(elapsedMs < 50, `malformed JWT took ${elapsedMs.toFixed(1)}ms`);
});

test("TC-336~337: checkSimpleRateLimit enforces per-key isolation and window reset", async () => {
  const keyA = `test-rl-a-${Date.now()}`;
  const keyB = `test-rl-b-${Date.now()}`;
  assert.equal(checkSimpleRateLimit(keyA, { windowMs: 60, max: 1 }).allowed, true);
  assert.equal(checkSimpleRateLimit(keyA, { windowMs: 60, max: 1 }).allowed, false);
  assert.equal(checkSimpleRateLimit(keyB, { windowMs: 60, max: 1 }).allowed, true);

  await new Promise((r) => setTimeout(r, 80));
  assert.equal(checkSimpleRateLimit(keyA, { windowMs: 60, max: 1 }).allowed, true);
});

#!/usr/bin/env node
/**
 * Post-deploy / local smoke test (no browser dependency).
 *
 *   SMOKE_BASE_URL=https://your-app.vercel.app npm run smoke
 *   npm run smoke            # defaults to http://127.0.0.1:3000 (run `npm run dev` first)
 *
 * Checks: /api/health contract, SPA shell served, security headers present.
 * For full browser E2E, install @playwright/test and point it at the same SMOKE_BASE_URL.
 */
const base = (process.env.SMOKE_BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    console.log(`[smoke] ok   ${name}`);
  } catch (err) {
    failures.push(name);
    console.error(`[smoke] FAIL ${name}: ${err instanceof Error ? err.message : err}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

await check("GET /api/health", async () => {
  const res = await fetch(`${base}/api/health`);
  assert(res.status === 200, `status ${res.status}`);
  const body = await res.json();
  assert(body.ok === true, "ok !== true");
  assert(typeof body.curriculumVersion === "string", "missing curriculumVersion");
  assert(typeof body.sessionSecretConfigured === "boolean", "missing sessionSecretConfigured");
});

await check("GET / serves SPA shell with security headers", async () => {
  const res = await fetch(`${base}/`);
  assert(res.status === 200, `status ${res.status}`);
  const html = await res.text();
  assert(html.includes('id="root"'), "missing #root mount node");
  assert(res.headers.get("x-content-type-options") === "nosniff", "missing nosniff");
  assert(
    res.headers.get("content-security-policy") ||
      res.headers.get("content-security-policy-report-only"),
    "missing CSP header"
  );
});

await check("GET /api/mcp/courseware requires login for catalog", async () => {
  const res = await fetch(`${base}/api/mcp/courseware`);
  assert(res.status === 401, `expected 401, got ${res.status}`);
});

if (failures.length) {
  console.error(`[smoke] ${failures.length} check(s) failed against ${base}`);
  process.exit(1);
}
console.log(`[smoke] all checks passed against ${base}`);

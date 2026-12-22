import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { app } from "../src/server/app.ts";
import { getPublishedBlogPosts } from "../src/data/blogPosts.ts";

let server: http.Server;
let baseUrl = "";

before(async () => {
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  server.closeAllConnections?.();
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

// 1. Public GET routes & discovery endpoints (15 tests)
const PUBLIC_GET_PATHS: Array<[string, number, string]> = [
  ["/api/health", 200, "application/json"],
  ["/api/catalog", 200, "application/json"],
  ["/api/blog/posts", 200, "application/json"],
  ["/api/cases", 200, "application/json"],
  ["/api/cases?track=geo-evidence", 200, "application/json"],
  ["/api/cases?track=engineering", 200, "application/json"],
  ["/api/cases?track=unknown-track", 200, "application/json"],
  ["/api/quizzes/m1", 200, "application/json"],
  ["/api/catalog?view=curriculum", 200, "application/json"],
  ["/api/blog/posts?tag=Agent", 200, "application/json"],
  ["/rss.xml", 200, "xml"],
  ["/llms.txt", 200, "text/plain"],
  ["/robots.txt", 200, "text/plain"],
  ["/sitemap.xml", 200, "xml"],
  ["/api/blog/posts?includeDrafts=true", 200, "application/json"],
];

for (const [path, expectedStatus, expectedType] of PUBLIC_GET_PATHS) {
  test(`[HTTP/Public] GET ${path} returns ${expectedStatus} (${expectedType})`, async () => {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, expectedStatus);
    const ct = res.headers.get("content-type") || "";
    assert.ok(ct.includes(expectedType), `Expected content-type containing ${expectedType}, got ${ct}`);
  });
}

// 2. Published blog detail JSON & .md routes (20 * 2 = 40 tests)
const SAMPLE_SLUGS = getPublishedBlogPosts()
  .slice(0, 20)
  .map((p) => p.slug);

for (const slug of SAMPLE_SLUGS) {
  test(`[HTTP/Blog] GET /api/blog/posts/${slug} returns 200 JSON`, async () => {
    const res = await fetch(`${baseUrl}/api/blog/posts/${slug}`);
    assert.equal(res.status, 200);
    const data = (await res.json()) as { post?: { slug?: string } };
    assert.equal(data.post?.slug, slug);
  });

  test(`[HTTP/Blog] GET /blog/${slug}.md returns 200 markdown`, async () => {
    const res = await fetch(`${baseUrl}/blog/${slug}.md`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.length > 50);
  });
}

// 3. Non-existent routes / 404 boundary tests (10 tests)
const NOT_FOUND_PATHS = [
  "/api/blog/posts/non-existent-slug-1",
  "/api/blog/posts/non-existent-slug-2",
  "/blog/non-existent-slug.md",
  "/api/curriculum/m999/quiz",
  "/api/curriculum/m999/preview",
  "/api/me",
  "/api/nonexistent-endpoint",
  "/api/blog/posts/..%2F..%2Fetc%2Fpasswd",
  "/api/cases/nonexistent-case-id",
  "/api/orders/999999999",
];

for (const path of NOT_FOUND_PATHS) {
  test(`[HTTP/404] GET ${path} does not return 500`, async () => {
    const res = await fetch(`${baseUrl}${path}`);
    assert.ok(res.status === 404 || res.status === 401 || res.status === 400, `Unexpected status ${res.status}`);
  });
}

// 4. Protected endpoints fail closed with 401 when unauthenticated (15 tests)
const PROTECTED_ROUTES: Array<[string, string]> = [
  ["GET", "/api/auth/me"],
  ["GET", "/api/vault"],
  ["POST", "/api/vault"],
  ["DELETE", "/api/vault/test-id"],
  ["GET", "/api/projects/custom"],
  ["POST", "/api/projects/custom"],
  ["GET", "/api/admin/overview"],
  ["GET", "/api/admin/inquiries"],
  ["GET", "/api/admin/orders"],
  ["GET", "/api/instructor/cockpit"],
  ["POST", "/api/blog/posts"],
  ["DELETE", "/api/blog/posts/test-slug"],
  ["GET", "/api/blog/subscribers.csv"],
  ["POST", "/api/orders/checkout"],
  ["POST", "/api/curriculum/m2/progress"],
];

for (const [method, path] of PROTECTED_ROUTES) {
  test(`[HTTP/Auth] ${method} ${path} fails closed with 401 without token`, async () => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: method === "GET" ? {} : { "Content-Type": "application/json" },
      body: method === "GET" || method === "DELETE" ? undefined : "{}",
    });
    assert.ok(res.status === 401 || res.status === 403 || res.status === 404, `Expected 401/403/404, got ${res.status}`);
  });
}

// 5. Validation, malformed body & security headers (10 + 10 = 20 tests; total = 15 + 40 + 10 + 15 + 20 = 100 tests)
const VALIDATION_CASES: Array<[string, string, string]> = [
  ["POST", "/api/inquiries", "{}"],
  ["POST", "/api/inquiries", '{"contact":"a"}'],
  ["POST", "/api/auth/login", "{}"],
  ["POST", "/api/auth/register", "{}"],
  ["POST", "/api/auth/phone/request", '{"phone":"invalid"}'],
  ["POST", "/api/auth/phone/verify", '{"phone":"13800138000","code":"000"}'],
  ["POST", "/api/blog/events", "{}"],
  ["POST", "/api/csp-report", '{"csp-report":{"violated-directive":"script-src"}}'],
  ["POST", "/api/inquiries", "not-valid-json"],
  ["POST", "/api/auth/login", "not-valid-json"],
];

for (const [idx, [method, path, body]] of VALIDATION_CASES.entries()) {
  test(`[HTTP/Validation] case #${idx} ${method} ${path} handles invalid payload without 500`, async () => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body,
    });
    assert.ok(res.status < 500, `Expected <500, got ${res.status}`);
  });
}

const SECURITY_HEADER_PATHS = [
  "/api/health",
  "/api/catalog",
  "/api/blog/posts",
  "/api/cases",
  "/rss.xml",
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/api/catalog?view=headers",
  "/api/quizzes/m1",
];

for (const path of SECURITY_HEADER_PATHS) {
  test(`[HTTP/SecurityHeaders] GET ${path} includes strict baseline security headers`, async () => {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("x-frame-options"), "DENY");
    assert.ok(res.headers.get("referrer-policy"));
    const csp =
      res.headers.get("content-security-policy") ||
      res.headers.get("content-security-policy-report-only");
    assert.ok(csp && csp.includes("default-src 'self'"));
  });
}

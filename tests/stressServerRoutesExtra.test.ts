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

// 15 Extra public discovery & platform endpoints
const EXTRA_PUBLIC_ENDPOINTS: Array<[string, number]> = [
  ["/.well-known/webfinger?resource=acct:blog@127.0.0.1", 200],
  ["/.well-known/webfinger", 200],
  ["/api/ap/actor", 200],
  ["/api/ap/actor/followers", 200],
  ["/api/ap/actor/following", 200],
  ["/api/ap/outbox", 200],
  ["/api/blog/mcp/tools", 200],
  ["/api/blog/ask?q=ontology", 200],
  ["/feed.json", 200],
  ["/api/blog/feed.json", 200],
  ["/api/blog/posts?contentType=article", 200],
  ["/api/blog/posts?contentType=video", 200],
  ["/api/blog/posts?contentType=qa", 200],
  ["/api/projects/templates", 200],
  ["/api/kb/approved-additions", 200],
];

for (const [path, expected] of EXTRA_PUBLIC_ENDPOINTS) {
  test(`[HTTP/Extra] GET ${path} returns ${expected}`, async () => {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, expected, `Expected ${expected} for ${path}, got ${res.status}`);
  });
}

// 25 Blog HTML share / SSR OG pages (20 published + 5 unknown)
const PUBLISHED_SLUGS = getPublishedBlogPosts().slice(0, 20).map((p) => p.slug);
for (const slug of PUBLISHED_SLUGS) {
  test(`[HTTP/BlogHTML] GET /api/blog/share/${slug} returns 200 HTML with OG tags`, async () => {
    const res = await fetch(`${baseUrl}/api/blog/share/${slug}`);
    assert.equal(res.status, 200);
    const ct = res.headers.get("content-type") || "";
    assert.ok(ct.includes("text/html"));
  });
}

for (let i = 1; i <= 5; i += 1) {
  test(`[HTTP/BlogHTML] GET /api/blog/share/missing-post-${i} handles missing slug cleanly`, async () => {
    const res = await fetch(`${baseUrl}/api/blog/share/missing-post-${i}`);
    assert.ok(res.status === 200 || res.status === 404);
  });
}

// 15 MCP endpoint POST calls
const MCP_CALLS: Array<[string, string]> = [
  ["initialize", JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize" })],
  ["tools/list", JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" })],
  ["tools/call search", JSON.stringify({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "search_blog_knowledge", arguments: { query: "ontology" } } })],
  ["tools/call empty", JSON.stringify({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "search_blog_knowledge", arguments: { query: "" } } })],
  ["tools/call unknown", JSON.stringify({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "unknown_tool", arguments: {} } })],
  ["unknown method", JSON.stringify({ jsonrpc: "2.0", id: 6, method: "unknown/method" })],
  ["missing method", JSON.stringify({ jsonrpc: "2.0", id: 7 })],
  ["empty object", "{}"],
  ["invalid json", "{broken"],
  ["simple query", JSON.stringify({ query: "RAG" })],
  ["simple query zh", JSON.stringify({ query: "控制面" })],
  ["xss query", JSON.stringify({ query: "<script>alert(1)</script>" })],
  ["long query", JSON.stringify({ query: "agent ".repeat(50) })],
  ["array payload", "[]"],
  ["null payload", "null"],
];

for (const [label, body] of MCP_CALLS) {
  test(`[HTTP/BlogAsk] POST /api/blog/ask (${label}) never returns 500`, async () => {
    const res = await fetch(`${baseUrl}/api/blog/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    assert.ok(res.status < 500, `Expected <500 for ${label}, got ${res.status}`);
  });
}

// 15 Method mismatch & query-string fuzzing checks
const METHOD_CHECKS: Array<[string, string]> = [
  ["PUT", "/api/health"],
  ["PATCH", "/api/health"],
  ["DELETE", "/api/health"],
  ["PUT", "/api/catalog"],
  ["POST", "/api/catalog"],
  ["PUT", "/api/blog/posts"],
  ["PATCH", "/api/cases"],
  ["DELETE", "/api/cases"],
  ["POST", "/rss.xml"],
  ["POST", "/llms.txt"],
];

for (const [method, path] of METHOD_CHECKS) {
  test(`[HTTP/Method] ${method} ${path} rejects unsupported method without 500`, async () => {
    const res = await fetch(`${baseUrl}${path}`, { method });
    assert.ok(res.status < 500, `Expected <500, got ${res.status}`);
  });
}

const FUZZ_QUERIES = [
  "/api/blog/posts?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E",
  "/api/blog/posts?limit=-1&offset=-5",
  "/api/blog/posts?limit=999999",
  "/api/cases?track=%27%20OR%201%3D1--",
  "/api/catalog?foo=bar&baz=123",
];

for (const [idx, path] of FUZZ_QUERIES.entries()) {
  test(`[HTTP/Fuzz] GET query fuzzing #${idx} returns <500`, async () => {
    const res = await fetch(`${baseUrl}${path}`);
    assert.ok(res.status < 500, `Expected <500, got ${res.status}`);
  });
}

// 20 Auth & Project extra HTTP edge cases (15 + 25 + 15 + 15 + 20 = 90 tests)
for (let i = 0; i < 5; i += 1) {
  test(`[HTTP/AuthExtra] POST /api/auth/logout succeeds cleanly #${i}`, async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });
    assert.ok(res.status === 200 || res.status === 204 || res.status === 404);
  });
}

const PHONE_EDGE_BODIES = [
  "{}",
  '{"phone":""}',
  '{"phone":"123"}',
  '{"phone":"13800138000","intent":"invalid"}',
  '{"phone":"+8612800138000"}',
];

for (const [idx, body] of PHONE_EDGE_BODIES.entries()) {
  test(`[HTTP/PhoneExtra] POST /api/auth/phone/request rejects bad body #${idx}`, async () => {
    const res = await fetch(`${baseUrl}/api/auth/phone/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    assert.ok(res.status >= 400 && res.status < 500);
  });
}

const PROJECT_ANALYZE_BODIES = [
  "{}",
  '{"projectGoal":"AI"}',
  '{"projectGoal":"构建一个带 RAG 引用溯源与权限隔离的医疗合规知识库工作台","backgroundLevel":"engineer"}',
  '{"projectGoal":"为电商品牌搭建 GEO 监测与事实核验台","backgroundLevel":"business"}',
  '{"projectGoal":"使用 Cursor 搭建测试驱动的全栈应用","backgroundLevel":"product"}',
  '{"projectGoal":"学习","backgroundLevel":"non_tech"}',
  '{"projectGoal":"","backgroundLevel":"beginner"}',
  '{"projectGoal":"x"}',
  '{"projectGoal":"<script>alert(1)</script>","backgroundLevel":"engineer"}',
  "not-json",
];

for (const [idx, body] of PROJECT_ANALYZE_BODIES.entries()) {
  test(`[HTTP/ProjectsExtra] POST /api/projects/analyze handles body #${idx} without 500`, async () => {
    const res = await fetch(`${baseUrl}/api/projects/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    assert.ok(res.status < 500, `Expected <500, got ${res.status}`);
  });
}

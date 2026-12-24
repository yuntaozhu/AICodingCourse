import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import {
  isSafeExternalHttpUrl,
  isSafeMarkdownUrl,
  safeMarkdownUrlTransform,
} from "../src/lib/safeMarkdownUrl.ts";
import {
  buildCspPolicy,
  CSP_REPORT_PATH,
  resolveCspMode,
} from "../src/server/middleware/securityHeaders.ts";

const ROOT = process.cwd();

// ---------------------------------------------------------------------------
// Markdown URL whitelist
// ---------------------------------------------------------------------------
test("markdown url whitelist allows http/https/mailto/anchors/relative", () => {
  for (const ok of [
    "https://example.com/a?b=c#d",
    "http://example.com",
    "HTTPS://EXAMPLE.COM",
    "mailto:teacher@example.com",
    "#section-1",
    "/blog/my-post",
    "/blog?q=a:b",
    "./relative.md",
    "../up/one",
    "?q=1",
    "docs/readme.md",
    "docs/a:b.md",
  ]) {
    assert.equal(isSafeMarkdownUrl(ok), true, ok);
    assert.equal(safeMarkdownUrlTransform(ok), ok);
  }
});

test("markdown url whitelist blocks script-capable and exotic protocols", () => {
  for (const bad of [
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    " javascript:alert(1)",
    "java\nscript:alert(1)",
    "java\tscript:alert(1)",
    "data:text/html;base64,PHNjcmlwdD4=",
    "vbscript:msgbox(1)",
    "file:///etc/passwd",
    "blob:https://example.com/uuid",
    "tel:+8613800000000",
    "//evil.example.com/x",
    "",
  ]) {
    assert.equal(isSafeMarkdownUrl(bad), false, JSON.stringify(bad));
    assert.equal(safeMarkdownUrlTransform(bad), "");
  }
});

test("external http url helper allows only absolute http(s)", () => {
  assert.equal(isSafeExternalHttpUrl("https://example.com/a"), true);
  assert.equal(isSafeExternalHttpUrl("http://example.com"), true);
  assert.equal(isSafeExternalHttpUrl("mailto:a@b.com"), false);
  assert.equal(isSafeExternalHttpUrl("/blog/x"), false);
  assert.equal(isSafeExternalHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeExternalHttpUrl("//evil.example"), false);
});

test("every ReactMarkdown usage in src passes urlTransform whitelist", () => {
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx$/.test(entry.name)) {
        const src = fs.readFileSync(full, "utf8");
        if (!/from "react-markdown"/.test(src)) continue;
        // Every JSX opening tag of the markdown component must carry urlTransform.
        const local = /import (\w+) from "react-markdown"/.exec(src)?.[1] ?? "ReactMarkdown";
        const tags = src.match(new RegExp(`<${local}(\\s[^>]*?|)>`, "gs")) ?? [];
        const multi = src.match(new RegExp(`<${local}\\s[\\s\\S]*?\\n\\s*>`, "g")) ?? [];
        for (const tag of [...tags, ...multi]) {
          if (!tag.includes("urlTransform")) offenders.push(path.relative(ROOT, full));
        }
      }
    }
  };
  walk(path.join(ROOT, "src"));
  assert.deepEqual([...new Set(offenders)], []);
});

// ---------------------------------------------------------------------------
// CSP
// ---------------------------------------------------------------------------
test("CSP production policy is strict on scripts and locks down objects/framing", () => {
  const policy = buildCspPolicy({ dev: false, reportUri: CSP_REPORT_PATH });
  assert.match(policy, /default-src 'self'/);
  assert.match(policy, /script-src 'self'[^;]*;/);
  const scriptSrc = /script-src ([^;]*)/.exec(policy)![1];
  assert.ok(!scriptSrc.includes("'unsafe-inline'"));
  assert.ok(!scriptSrc.includes("'unsafe-eval'"));
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /base-uri 'self'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.match(policy, /upgrade-insecure-requests/);
  assert.match(policy, new RegExp(`report-uri ${CSP_REPORT_PATH}`));
});

test("CSP dev policy relaxes scripts only for Vite HMR", () => {
  const policy = buildCspPolicy({ dev: true });
  const scriptSrc = /script-src ([^;]*)/.exec(policy)![1];
  assert.ok(scriptSrc.includes("'unsafe-inline'"));
  assert.ok(!/upgrade-insecure-requests/.test(policy));
});

test("CSP mode defaults to enforce in production and report-only elsewhere", () => {
  assert.equal(resolveCspMode({ NODE_ENV: "production" } as NodeJS.ProcessEnv), "enforce");
  assert.equal(resolveCspMode({ VERCEL_ENV: "production" } as NodeJS.ProcessEnv), "enforce");
  assert.equal(resolveCspMode({ NODE_ENV: "development" } as NodeJS.ProcessEnv), "report-only");
  assert.equal(
    resolveCspMode({ NODE_ENV: "production", CSP_MODE: "report-only" } as NodeJS.ProcessEnv),
    "report-only"
  );
  assert.equal(
    resolveCspMode({ NODE_ENV: "production", CSP_MODE: "off" } as NodeJS.ProcessEnv),
    "off"
  );
});

test("vercel.json static headers stay in sync with the server CSP policy", () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8")) as {
    headers?: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
  };
  const group = cfg.headers?.find((h) => !h.source.includes("api/") || h.source.includes("?!api"));
  assert.ok(group, "vercel.json must define security headers for non-API routes");
  const byKey = new Map(group!.headers.map((h) => [h.key, h.value]));
  assert.equal(byKey.get("X-Content-Type-Options"), "nosniff");
  assert.match(byKey.get("Content-Security-Policy") || "", /frame-ancestors 'none'/);
  assert.equal(
    byKey.get("Content-Security-Policy-Report-Only"),
    buildCspPolicy({
      dev: false,
      reportUri: CSP_REPORT_PATH,
      includeUpgradeInsecureRequests: false,
    }),
    "Report-Only policy in vercel.json drifted from buildCspPolicy(); update vercel.json."
  );
});

// ---------------------------------------------------------------------------
// JWT TTL
// ---------------------------------------------------------------------------
test("session token TTL is 7 days in production and 30 days in dev", async () => {
  const prevEnv = { ...process.env };
  try {
    process.env.SESSION_SECRET = "unit-test-secret-1234567890";
    const { signToken } = await import("../src/server/services/tokenService.ts");
    const decodeExp = (token: string) =>
      (JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")) as { exp: number })
        .exp;
    const now = Math.floor(Date.now() / 1000);

    delete process.env.VERCEL_ENV;
    delete process.env.AICODING_ENV;
    process.env.NODE_ENV = "production";
    const prodTtl = decodeExp(signToken({ userId: 1, email: "a@b.c" })) - now;
    assert.ok(Math.abs(prodTtl - 7 * 24 * 3600) < 10, `prod ttl was ${prodTtl}`);

    process.env.NODE_ENV = "development";
    const devTtl = decodeExp(signToken({ userId: 1, email: "a@b.c" })) - now;
    assert.ok(Math.abs(devTtl - 30 * 24 * 3600) < 10, `dev ttl was ${devTtl}`);
  } finally {
    for (const k of Object.keys(process.env)) if (!(k in prevEnv)) delete process.env[k];
    Object.assign(process.env, prevEnv);
  }
});

// ---------------------------------------------------------------------------
// Router split + /api/health contract (no supertest dependency: node http + fetch)
// ---------------------------------------------------------------------------
test("app.ts mounts extracted domain routers", () => {
  const appSrc = fs.readFileSync(path.join(ROOT, "src/server/app.ts"), "utf8");
  for (const name of ["healthRouter", "blueprintsRouter", "mcpRouter"]) {
    assert.match(appSrc, new RegExp(`app\\.use\\(${name}\\)`), `${name} not mounted`);
  }
  for (const file of ["health.ts", "blueprints.ts", "mcp.ts"]) {
    assert.ok(fs.existsSync(path.join(ROOT, "src/server/routes", file)), file);
  }
});

test("GET /api/health returns contract fields and security headers", async () => {
  process.env.SESSION_SECRET ||= "unit-test-secret-1234567890";
  const { app } = await import("../src/server/app.ts");
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    const { port } = server.address() as AddressInfo;
    const base = `http://127.0.0.1:${port}`;

    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as Record<string, unknown>;
    assert.equal(body.ok, true);
    assert.equal(typeof body.model, "string");
    assert.equal(typeof body.sessionSecretConfigured, "boolean");
    assert.equal(typeof body.blobUploadEnabled, "boolean");
    assert.equal(typeof body.curriculumVersion, "string");
    assert.ok(!("dbOk" in body), "dbOk must only appear with ?db=1");

    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.ok(
      res.headers.get("content-security-policy") ||
        res.headers.get("content-security-policy-report-only"),
      "CSP header (enforce or report-only) must be present"
    );

    // Extracted MCP router: anonymous catalog listing still requires login.
    const mcp = await fetch(`${base}/api/mcp/courseware`);
    assert.equal(mcp.status, 401);

    // CSP report sink accepts reports.
    const report = await fetch(`${base}${CSP_REPORT_PATH}`, {
      method: "POST",
      headers: { "content-type": "application/csp-report" },
      body: JSON.stringify({ "csp-report": { "violated-directive": "script-src" } }),
    });
    assert.equal(report.status, 204);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

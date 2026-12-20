import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { app } from "../src/server/app.ts";
import {
  isFreeTrialModule,
  normalizeModuleId,
} from "../src/server/services/curriculumService.ts";

test("normalizeModuleId and isFreeTrialModule handle m1/M1/m01/M01 uniformly", () => {
  assert.equal(normalizeModuleId("m1"), "m1");
  assert.equal(normalizeModuleId("M1"), "m1");
  assert.equal(normalizeModuleId("m01"), "m1");
  assert.equal(normalizeModuleId(" M01 "), "m1");
  assert.equal(normalizeModuleId("m06"), "m6");
  assert.equal(normalizeModuleId("m10"), "m10");

  assert.equal(isFreeTrialModule("m1"), true);
  assert.equal(isFreeTrialModule("m01"), true);
  assert.equal(isFreeTrialModule("M1"), true);
  assert.equal(isFreeTrialModule("m2"), false);
  assert.equal(isFreeTrialModule("m06"), false);
});

test("API hardening: JSON 404 fallback, MCP m01 normalization, and DB-less public fallbacks", async () => {
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  try {
    const { port } = server.address() as AddressInfo;
    const base = `http://127.0.0.1:${port}`;

    const r404 = await fetch(`${base}/api/non-existent-endpoint`);
    assert.equal(r404.status, 404);
    assert.ok((r404.headers.get("content-type") || "").includes("application/json"));
    const body404 = (await r404.json()) as { error?: string };
    assert.ok(typeof body404.error === "string" && body404.error.length > 0);

    const rMcp01 = await fetch(`${base}/api/mcp/courseware?moduleId=m01`);
    assert.equal(rMcp01.status, 200);

    const rMcpLocked = await fetch(`${base}/api/mcp/courseware?moduleId=m6`);
    assert.equal(rMcpLocked.status, 403);

    const rCases = await fetch(`${base}/api/cases`);
    assert.equal(rCases.status, 200);
    const casesBody = (await rCases.json()) as { ok?: boolean; cases?: unknown[] };
    assert.equal(casesBody.ok, true);
    assert.ok(Array.isArray(casesBody.cases) && casesBody.cases.length > 0);

    const rTemplates = await fetch(`${base}/api/projects/templates`);
    assert.equal(rTemplates.status, 200);
    const tplBody = (await rTemplates.json()) as { ok?: boolean; templates?: unknown[] };
    assert.equal(tplBody.ok, true);
    assert.ok(Array.isArray(tplBody.templates) && tplBody.templates.length > 0);

    const rKb = await fetch(`${base}/api/kb/approved-additions`);
    assert.equal(rKb.status, 200);
    const kbBody = (await rKb.json()) as { ok?: boolean; items?: unknown[] };
    assert.equal(kbBody.ok, true);
    assert.ok(Array.isArray(kbBody.items));

    const rBlueprints = await fetch(`${base}/api/blueprints`);
    assert.equal(rBlueprints.status, 200);
    const bpListBody = (await rBlueprints.json()) as { ok?: boolean; blueprints?: unknown[] };
    assert.equal(bpListBody.ok, true);
    assert.ok(Array.isArray(bpListBody.blueprints) && bpListBody.blueprints.length > 0);

    const rBlueprintM01 = await fetch(`${base}/api/blueprints/m01`);
    assert.equal(rBlueprintM01.status, 200);

    const rCatalog = await fetch(`${base}/api/catalog`);
    assert.equal(rCatalog.status, 200);
    const catalogBody = (await rCatalog.json()) as {
      curriculum?: { modules?: unknown[] };
      products?: unknown[];
    };
    assert.ok(Array.isArray(catalogBody.curriculum?.modules) && catalogBody.curriculum.modules.length > 0);
    assert.ok(Array.isArray(catalogBody.products));

    const rRobots = await fetch(`${base}/robots.txt`);
    assert.equal(rRobots.status, 200);
    const robotsTxt = await rRobots.text();
    assert.ok(robotsTxt.includes("GPTBot") && robotsTxt.includes("Allow: /courses"));

    const rLlms = await fetch(`${base}/llms.txt`);
    assert.equal(rLlms.status, 200);
    const llmsTxt = await rLlms.text();
    assert.ok(llmsTxt.includes("enterprise-seo-aeo-geo"));

    const rAudit = await fetch(`${base}/api/seo-aeo-geo/audit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        brandName: "Coding Everything",
        targetKeywords: ["GEO", "AEO"],
        tldrSummary: "Coding Everything 提供企业级搜索引擎优化、答案引擎与生成式引擎全栈交付方法与 100 分体检工具，帮助公司建立可核验的引用规范。",
        bodyMarkdown:
          "> 权威依据：https://example.com/geo\n\n> 实测来源：https://example.com/aeo\n\n| 维度 | 指标 |\n| :--- | :--- |\n| GEO | 37% 提升 |\n\n通过 13 门课程、6 个核心模块与 12 项交付检查，企业可在 14 天内完成结构化语料、直答摘要与同源事实表建设，同时避免关键词堆砌。",
        faqItems: [
          { question: "什么是企业级交付方案？", answer: "通过结构化直答、Schema 与同源事实表提升大模型引用率与可信度。" },
          { question: "需要多久完成基线改造？", answer: "标准企业网站通常在 14 天内完成首字节直出与全站结构化改造。" },
        ],
        hasSchemaJsonLd: true,
        hasLlmsTxt: true,
        aiCrawlersAllowed: true,
      }),
    });
    assert.equal(rAudit.status, 200);
    const auditBody = (await rAudit.json()) as { ok?: boolean; report?: { totalScore?: number } };
    assert.equal(auditBody.ok, true);
    assert.ok((auditBody.report?.totalScore ?? 0) >= 70);

    const rClipAnon = await fetch(`${base}/api/vault/clip-url`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/article" }),
    });
    assert.equal(rClipAnon.status, 401);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

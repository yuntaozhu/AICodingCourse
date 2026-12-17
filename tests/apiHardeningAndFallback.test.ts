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
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

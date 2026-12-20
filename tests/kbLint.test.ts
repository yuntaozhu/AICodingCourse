import assert from "node:assert/strict";
import test from "node:test";
import { lintPersonalVault } from "../src/data/kbLint.ts";
import {
  buildKarpathyVaultBundle,
  compileVaultIndexMarkdown,
  type PersonalVaultItem,
} from "../src/data/personalVaultStore.ts";
import { buildVaultGraphData } from "../src/data/vaultGraph.ts";
import { queryPersonalVault } from "../src/data/vaultQuery.ts";
import { buildZipBytes } from "../src/data/zipBuilder.ts";

function makeItem(overrides: Partial<PersonalVaultItem>): PersonalVaultItem {
  return {
    id: overrides.id ?? "vault-1",
    title: overrides.title ?? "测试笔记",
    entryKind: overrides.entryKind ?? "concept",
    moduleCode: overrides.moduleCode ?? "M1",
    tags: overrides.tags ?? ["ai-coding"],
    wikilinks: overrides.wikilinks ?? [],
    personalNotes: overrides.personalNotes ?? "",
    personalQuestions: overrides.personalQuestions ?? "",
    sourceType: overrides.sourceType ?? "manual",
    sourceId: overrides.sourceId ?? "",
    sourceTitle: overrides.sourceTitle ?? "",
    sourceUrl: overrides.sourceUrl ?? "",
    sourceVersion: overrides.sourceVersion ?? "",
    sourceSnapshot: overrides.sourceSnapshot ?? "",
    archived: overrides.archived ?? false,
    syncState: overrides.syncState ?? "local_only",
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    ...overrides,
  };
}

test("lintPersonalVault returns 100 on empty vault and healthy mutually-linked vault", () => {
  const empty = lintPersonalVault([]);
  assert.equal(empty.totalItems, 0);
  assert.equal(empty.healthScore, 100);
  assert.equal(empty.issues.length, 0);

  const healthy = lintPersonalVault([
    makeItem({ id: "v1", title: "控制面蓝图", personalNotes: "参考 [[确定性验真]]" }),
    makeItem({ id: "v2", title: "确定性验真", personalNotes: "源自 [[控制面蓝图]]" }),
  ]);
  assert.equal(healthy.totalItems, 2);
  assert.equal(healthy.healthScore, 100);
  assert.equal(healthy.brokenLinkCount, 0);
  assert.equal(healthy.orphanCount, 0);
});

test("lintPersonalVault detects broken wikilinks, orphan notes, duplicate titles, and source updates", () => {
  const report = lintPersonalVault([
    makeItem({
      id: "v1",
      title: "上下文工程",
      personalNotes: "详见 [[不存在的概念]]",
      hasSourceUpdate: true,
      latestSourceVersion: "v1.5",
    }),
    makeItem({
      id: "v2",
      title: "孤岛笔记",
      moduleCode: "",
      tags: [],
    }),
    makeItem({ id: "v3", title: "重复标题", personalNotes: "[[上下文工程]]" }),
    makeItem({ id: "v4", title: " 重复标题 ", personalNotes: "[[上下文工程]]" }),
    makeItem({
      id: "v5",
      title: "已归档条目",
      archived: true,
      personalNotes: "[[已归档断链不应计入]]",
    }),
  ]);

  assert.equal(report.totalItems, 4);
  assert.equal(report.brokenLinkCount, 1);
  assert.equal(report.orphanCount, 1);
  assert.equal(report.duplicateTitleCount, 2);
  assert.equal(report.pendingUpdateCount, 1);
  assert.ok(report.healthScore < 100);

  const broken = report.issues.find((i) => i.ruleId === "broken_wikilink");
  assert.equal(broken?.suggestedTargetTitle, "不存在的概念");
  assert.ok(report.issues.some((i) => i.ruleId === "missing_metadata" && i.itemId === "v2"));
});

test("compileVaultIndexMarkdown and buildKarpathyVaultBundle produce 3-layer wiki/raw/CLAUDE.md bundle", () => {
  const sample = [
    makeItem({
      id: "v1",
      title: "GEO 直答规范",
      entryKind: "clip",
      moduleCode: "M4",
      tags: ["geo", "aeo"],
      sourceUrl: "https://example.com/geo",
      sourceSnapshot: "# 原文快照\n保留数字 37%",
      personalNotes: "关联 [[控制面蓝图]]",
    }),
    makeItem({
      id: "v2",
      title: "已归档条目",
      archived: true,
    }),
  ];

  const indexMd = compileVaultIndexMarkdown(sample);
  assert.ok(indexMd.includes("[[GEO 直答规范]]"));
  assert.ok(!indexMd.includes("已归档条目"));

  const bundle = buildKarpathyVaultBundle(sample);
  const paths = bundle.files.map((f) => f.path);
  assert.ok(paths.includes("wiki/INDEX.md"));
  assert.ok(paths.includes("CLAUDE.md"));
  assert.ok(paths.some((p) => p.startsWith("wiki/") && p.endsWith(".md") && p !== "wiki/INDEX.md"));
  assert.ok(paths.some((p) => p.startsWith("raw/") && p.endsWith(".source.md")));
});

test("buildVaultGraphData computes degrees, orphans, broken targets, and module filters", () => {
  const sample = [
    makeItem({
      id: "v1",
      title: "控制面",
      moduleCode: "M1",
      personalNotes: "链接 [[第二外脑]] 与 [[缺失节点]]",
    }),
    makeItem({
      id: "v2",
      title: "第二外脑",
      moduleCode: "M1",
      personalNotes: "",
    }),
    makeItem({
      id: "v3",
      title: "孤岛节点",
      moduleCode: "M2",
      personalNotes: "",
    }),
  ];

  const allGraph = buildVaultGraphData(sample);
  assert.equal(allGraph.stats.noteCount, 3);
  assert.equal(allGraph.stats.edgeCount, 2);
  assert.equal(allGraph.stats.orphanCount, 1);
  assert.equal(allGraph.stats.brokenTargetCount, 1);

  const m2Graph = buildVaultGraphData(sample, { moduleFilter: "M2" });
  assert.equal(m2Graph.stats.noteCount, 1);
  assert.equal(m2Graph.stats.edgeCount, 0);
  assert.equal(m2Graph.stats.orphanCount, 1);
});

test("queryPersonalVault ranks hits and builds grounded context prompt", () => {
  const sample = [
    makeItem({
      id: "v1",
      title: "GEO 直答规范",
      moduleCode: "M4",
      tags: ["geo", "citation"],
      personalNotes: "所有品牌数据必须保留可回查来源。",
    }),
    makeItem({
      id: "v2",
      title: "敏感性分析沙盒",
      moduleCode: "M1",
      personalNotes: "用确定性脚本跑 100 组参数组合。",
    }),
  ];

  const res = queryPersonalVault(sample, "GEO 来源");
  assert.equal(res.hits.length, 1);
  assert.equal(res.hits[0]?.item.id, "v1");
  assert.ok(res.groundedContextPrompt.includes("[[GEO 直答规范]]"));
  assert.ok(res.indexPreview.includes("[[敏感性分析沙盒]]"));
});

test("buildZipBytes generates valid ZIP local headers and EOCD signature", () => {
  const zip = buildZipBytes([
    { path: "wiki/INDEX.md", content: "# Index\n" },
    { path: "CLAUDE.md", content: "# Rules\n" },
  ]);
  // Local file header PK\x03\x04
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);
  assert.equal(zip[2], 0x03);
  assert.equal(zip[3], 0x04);
  // End of central directory PK\x05\x06 near tail
  const tailOffset = zip.length - 22;
  assert.equal(zip[tailOffset], 0x50);
  assert.equal(zip[tailOffset + 1], 0x4b);
  assert.equal(zip[tailOffset + 2], 0x05);
  assert.equal(zip[tailOffset + 3], 0x06);
});

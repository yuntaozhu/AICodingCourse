import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LAB_MODEL_IDS, LAB_REGISTRY } from "../src/content/lab/registry.ts";
import {
  defaultParams,
  evaluate,
  renderStaticSnapshotMarkdown,
} from "../src/content/lab/model-collapse/model.ts";
import { EXPLORABLE_PRIMITIVE_NAMES } from "../src/website/features/blog/explorable/index.ts";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import { auditBlogSeoAndGeo } from "../src/data/blogSeoAndImport.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

test("model-collapse model.ts has no third-party imports", () => {
  const modelPath = path.join(repoRoot, "src/content/lab/model-collapse/model.ts");
  const text = readFileSync(modelPath, "utf8");
  const importLines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^import\s/.test(line));
  assert.equal(importLines.length, 0, `Expected zero imports, got: ${importLines.join("; ")}`);
});

test("model-collapse evaluate and static snapshot are non-empty", () => {
  const result = evaluate(defaultParams);
  assert.ok(result.points.length >= 2);
  assert.ok(Number.isFinite(result.metrics.steadyStateV));
  const snapshot = renderStaticSnapshotMarkdown();
  assert.ok(snapshot.trim().length > 80);
  assert.match(snapshot, /V\*/);
});

test("lab registry exposes only whitelisted model ids", () => {
  assert.deepEqual([...LAB_MODEL_IDS].sort(), ["model-collapse"]);
  assert.equal(Object.keys(LAB_REGISTRY).sort().join(","), "model-collapse");
  for (const id of LAB_MODEL_IDS) {
    assert.ok(LAB_REGISTRY[id]?.evaluate(defaultParams).points.length > 0);
  }
});

test("explorable primitives whitelist stays frozen at four", () => {
  assert.deepEqual([...EXPLORABLE_PRIMITIVE_NAMES].sort(), [
    "CausalGraph",
    "DepthLens",
    "InlineVar",
    "ParamExplorer",
  ]);
  assert.equal(EXPLORABLE_PRIMITIVE_NAMES.length, 4);
});

test("flagship model-collapse post passes SEO/GEO hard gates", () => {
  const post = BLOG_POSTS.find((p) => p.slug === "ai-content-homogenization-model-collapse");
  assert.ok(post, "seed flagship post missing");
  assert.equal(post.explorableModelId, "model-collapse");
  assert.match(post.bodyMarkdown, /```explorable-param/);
  const audit = auditBlogSeoAndGeo(post);
  assert.equal(audit.readyForPublish, true, JSON.stringify(audit.checks.filter((c) => !c.passed)));
});

test("AX server HTML and markdown twin include body and snapshot", async () => {
  const { buildBlogPostServerHtml, buildBlogPostMarkdownTwin } = await import(
    "../src/server/services/blogService.ts"
  );
  const post = BLOG_POSTS.find((p) => p.slug === "ai-content-homogenization-model-collapse");
  assert.ok(post);
  const html = buildBlogPostServerHtml("https://example.com", post!);
  assert.match(html, /<h1>/);
  assert.match(html, /核心结论/);
  assert.match(html, /text\/markdown/);
  const md = buildBlogPostMarkdownTwin("https://example.com", post!);
  assert.match(md, /geoDirectAnswer/);
  assert.match(md, /稳态|V\*/);
});
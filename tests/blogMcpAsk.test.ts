import assert from "node:assert/strict";
import test from "node:test";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import {
  getBlogMcpToolsManifest,
  queryPublishedBlogKnowledge,
} from "../src/server/services/blogMcpService.ts";

test("NLWeb /api/blog/ask returns Schema.org grounded results and never leaks drafts", () => {
  const res = queryPublishedBlogKnowledge(
    "https://example.com",
    BLOG_POSTS,
    "ACL Pre-filter RRF",
    5
  );

  assert.equal(res["@context"], "https://schema.org");
  assert.equal(res["@type"], "SearchResultsPage");
  assert.equal(res.grounded, true);
  assert.ok(res.results.length >= 1);
  assert.ok(res.matchedConcepts.some((c) => c.slug === "acl-pre-filter"));
  assert.ok(res.matchedPacks.some((p) => p.slug === "rag-acl-prefilter-pack"));

  const first = res.results[0];
  assert.ok(first.url.startsWith("https://example.com/blog/"));
  assert.ok(first.markdownUrl.endsWith(".md"));
  assert.ok(Array.isArray(first.evidenceChain) && first.evidenceChain.length >= 1);

  const draftLeak = queryPublishedBlogKnowledge(
    "https://example.com",
    BLOG_POSTS,
    "internal-draft-sandbox-cost-benchmark",
    10
  );
  assert.equal(
    draftLeak.results.some((r) => r.slug === "internal-draft-sandbox-cost-benchmark"),
    false
  );
});

test("NLWeb /api/blog/ask returns grounded=false on unmatched queries", () => {
  const res = queryPublishedBlogKnowledge(
    "https://example.com",
    BLOG_POSTS,
    "zzzz_nonexistent_token_99999",
    5
  );
  assert.equal(res.grounded, false);
  assert.equal(res.totalResults, 0);
  assert.deepEqual(res.results, []);
});

test("MCP tools manifest exposes 6 read-only endpoints", () => {
  const manifest = getBlogMcpToolsManifest("https://example.com");
  assert.equal(manifest.protocol, "nlweb-mcp-readonly/v1");
  assert.equal(manifest.tools.length, 6);
  assert.deepEqual(
    manifest.tools.map((t) => t.name),
    [
      "ask_blog_knowledge",
      "get_blog_markdown",
      "list_blog_packs",
      "get_concept_boundaries",
      "get_failure_scenarios",
      "export_project_rules",
    ]
  );
});

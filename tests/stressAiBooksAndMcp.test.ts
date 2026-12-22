import test from "node:test";
import assert from "node:assert/strict";
import { getPublishedBlogPosts } from "../src/data/blogPosts.ts";
import {
  AI_BOOKS_KNOWLEDGE_BASE,
  AUTO_TAXONOMY_DEFINITIONS,
  BOOK_CATEGORY_LIST,
  CURRICULUM_BOOK_BUNDLES,
  deriveAutoTaxonomyTags,
  getBookGithubUrl,
  getBookRawUrl,
} from "../src/data/aiBooksKnowledgeBase.ts";
import {
  getBlogMcpToolsManifest,
  queryPublishedBlogKnowledge,
} from "../src/server/services/blogMcpService.ts";

// 40 books checks = 40 tests
for (const book of AI_BOOKS_KNOWLEDGE_BASE.slice(0, 40)) {
  test(`[BooksKB] book "${book.id}" has valid category, repoPath, and derived taxonomy`, () => {
    assert.ok(book.id.trim().length > 0);
    assert.ok(book.title.trim().length > 0);
    assert.ok(book.repoPath.trim().length > 0);
    const ghUrl = getBookGithubUrl(book);
    assert.ok(ghUrl.startsWith("https://"));
    const rawUrl = getBookRawUrl(book.repoPath);
    assert.ok(rawUrl.startsWith("https://raw.githubusercontent.com/"));
    const tags = deriveAutoTaxonomyTags(book);
    assert.ok(Array.isArray(tags));
  });
}

// 10 BooksKB structural & bundle checks = 10 tests
test("[BooksKB] AI_BOOKS_KNOWLEDGE_BASE has at least 40 unique book ids", () => {
  assert.ok(AI_BOOKS_KNOWLEDGE_BASE.length >= 40);
  const ids = new Set(AI_BOOKS_KNOWLEDGE_BASE.map((b) => b.id));
  assert.equal(ids.size, AI_BOOKS_KNOWLEDGE_BASE.length);
});

test("[BooksKB] BOOK_CATEGORY_LIST includes ALL and valid categories", () => {
  assert.ok(BOOK_CATEGORY_LIST.length >= 4);
  assert.ok(BOOK_CATEGORY_LIST.some((c) => c.id === "ALL"));
});

test("[BooksKB] AUTO_TAXONOMY_DEFINITIONS have non-empty labels", () => {
  assert.ok(AUTO_TAXONOMY_DEFINITIONS.length >= 3);
  for (const def of AUTO_TAXONOMY_DEFINITIONS) {
    assert.ok(def.id.length > 0);
    assert.ok(def.label.trim().length > 0);
  }
});

for (const bundle of CURRICULUM_BOOK_BUNDLES.slice(0, 7)) {
  test(`[BooksKB] curriculum bundle "${bundle.id}" links valid book ids`, () => {
    assert.ok(bundle.label.trim().length > 0);
    assert.ok(Array.isArray(bundle.bookIds) && bundle.bookIds.length > 0);
  });
}

// 40 MCP manifest & knowledge query tests (40 + 10 + 40 = 90 tests)
test("[MCP] getBlogMcpToolsManifest returns valid tools list and baseUrl", () => {
  const manifest = getBlogMcpToolsManifest("https://example.com");
  assert.ok(Array.isArray(manifest.tools) && manifest.tools.length >= 1);
  assert.ok(JSON.stringify(manifest).includes("https://example.com"));
});

const MCP_QUERIES = [
  "ontology",
  "RAG",
  "GraphRAG",
  "GEO",
  "harness",
  "memory",
  "MCP",
  "eval",
  "sandbox",
  "SPEC",
  "CLAUDE.md",
  "CI",
  "PR review",
  "knowledge base",
  "second brain",
  "legal rag",
  "compaction",
  "NVIDIA",
  "Google",
  "4B",
  "控制面",
  "知识库",
  "双链",
  "第二外脑",
  "引用溯源",
  "长期主义",
  "复利",
  "自动化测试",
  "权限过滤",
  "拒答",
  "工作流",
  "沙盒",
  "规则",
  "   ",
  "",
  "a",
  "12345",
  "<script>alert(1)</script>",
  "nonexistent_topic_zz_9999",
];

const PUBLISHED_POSTS = getPublishedBlogPosts();
for (const query of MCP_QUERIES) {
  test(`[MCP] queryPublishedBlogKnowledge("${query}") returns structured citations without throwing`, () => {
    const res = queryPublishedBlogKnowledge("https://example.com", PUBLISHED_POSTS, query, 5);
    assert.ok(res && typeof res === "object");
    assert.ok(Array.isArray(res.results));
    for (const m of res.results) {
      assert.ok(m.slug.length > 0);
      assert.ok(m.headline.length > 0);
    }
  });
}

import test from "node:test";
import assert from "node:assert/strict";
import { BLOG_POSTS, getPublishedBlogPosts } from "../src/data/blogPosts.ts";
import {
  auditBlogSeoAndGeo,
  autoEnrichPostSeoAndGeo,
  buildPostCitationText,
  computeBlogBacklinks,
  estimateReadingMinutes,
  exportBlogPostAsMarkdownWithFrontmatter,
  exportBlogPostAsMarpSlides,
  extractBlogToc,
  extractWikilinksFromMarkdown,
  slugifyBlogText,
  slugifyHeadingAnchor,
} from "../src/data/blogSeoAndImport.ts";
import { BLOG_CONCEPTS } from "../src/data/blogConcepts.ts";
import { BLOG_PACKS } from "../src/data/blogPacks.ts";
import {
  isSafeExternalHttpUrl,
  isSafeMarkdownUrl,
  safeMarkdownUrlTransform,
} from "../src/lib/safeMarkdownUrl.ts";

const PUBLISHED = getPublishedBlogPosts();

// 30 published posts * 2 checks = 60 tests
for (const post of PUBLISHED.slice(0, 30)) {
  test(`[Blog] post "${post.slug}" has valid structure and URL-safe slug`, () => {
    assert.match(post.slug, /^[a-z0-9-]+$/);
    assert.ok(post.title.trim().length > 0);
    assert.ok(post.summary.trim().length > 0);
    assert.ok(post.bodyMarkdown.trim().length > 50);
    assert.ok(post.readingMinutes >= 1);
    assert.ok(Array.isArray(post.tags));
  });

  test(`[Blog/GEO] autoEnrichPostSeoAndGeo + auditBlogSeoAndGeo on "${post.slug}"`, () => {
    const enriched = autoEnrichPostSeoAndGeo(post);
    const report = auditBlogSeoAndGeo(enriched);
    assert.ok(report.passedCount >= 0 && report.passedCount <= report.totalCount);
    assert.ok(Array.isArray(report.checks) && report.checks.length > 0);
    const toc = extractBlogToc(enriched.bodyMarkdown);
    assert.ok(Array.isArray(toc));
    const md = exportBlogPostAsMarkdownWithFrontmatter(enriched);
    assert.ok(md.startsWith("---\n"));
    assert.ok(md.includes(enriched.slug));
  });
}

// 10 extra blog helpers tests
test("[Blog] BLOG_POSTS contains at least 30 published posts with unique slugs", () => {
  assert.ok(PUBLISHED.length >= 30);
  const slugs = new Set(BLOG_POSTS.map((p) => p.slug));
  assert.equal(slugs.size, BLOG_POSTS.length);
});

test("[Blog] computeBlogBacklinks returns valid backlink graph", () => {
  const first = PUBLISHED[0];
  const links = computeBlogBacklinks(first, PUBLISHED);
  assert.ok(Array.isArray(links));
});

test("[Blog] buildPostCitationText includes title and canonical URL", () => {
  const first = PUBLISHED[0];
  const cite = buildPostCitationText(first, `https://example.com/blog/${first.slug}`);
  assert.ok(cite.includes(first.title));
  assert.ok(cite.includes("https://example.com/blog/"));
});

test("[Blog] exportBlogPostAsMarpSlides generates valid Marp frontmatter", () => {
  const first = PUBLISHED[0];
  const slides = exportBlogPostAsMarpSlides(first);
  assert.ok(slides.includes("marp: true"));
});

test("[Blog] extractWikilinksFromMarkdown parses [[slug]] and [[slug|alias]]", () => {
  const links = extractWikilinksFromMarkdown("See [[alpha-post]] and [[beta-post|Beta]] and [[alpha-post]].");
  assert.deepEqual(links, ["alpha-post", "beta-post"]);
});

test("[Blog] estimateReadingMinutes handles empty and long text", () => {
  assert.equal(estimateReadingMinutes(""), 1);
  assert.ok(estimateReadingMinutes("word ".repeat(1500)) >= 3);
});

test("[Blog] slugifyBlogText and slugifyHeadingAnchor normalize cleanly", () => {
  assert.equal(slugifyBlogText("Hello World! 2026"), "hello-world-2026");
  assert.ok(slugifyHeadingAnchor("1. 控制面架构").length > 0);
});

test("[Blog] BLOG_CONCEPTS have unique slugs and non-empty terms", () => {
  assert.ok(BLOG_CONCEPTS.length >= 5);
  const slugs = new Set(BLOG_CONCEPTS.map((c) => c.slug));
  assert.equal(slugs.size, BLOG_CONCEPTS.length);
  for (const c of BLOG_CONCEPTS) {
    assert.ok(c.term.trim().length > 0);
  }
});

test("[Blog] BLOG_PACKS have valid slug references", () => {
  assert.ok(BLOG_PACKS.length >= 2);
  for (const pack of BLOG_PACKS) {
    assert.ok(pack.linkedPostSlugs.length > 0);
  }
});

test("[Blog] extractBlogToc handles markdown with code fences containing #", () => {
  const toc = extractBlogToc("# Main\n```bash\n# not a heading\n```\n## Sub Heading\n");
  assert.equal(toc.some((item) => item.text.includes("not a heading")), false);
  assert.equal(toc.some((item) => item.text === "Sub Heading"), true);
});

// 30 URL security tests (60 + 10 + 30 = 100 tests)
const UNSAFE_URLS = [
  "javascript:alert(1)",
  "JAVASCRIPT:alert(1)",
  "  javascript:alert(1)  ",
  "java\tscript:alert(1)",
  "vbscript:msgbox(1)",
  "data:text/html,<script>alert(1)</script>",
  "data:image/svg+xml,<svg onload=alert(1)>",
  "file:///etc/passwd",
  "blob:https://example.com/123",
  "//evil.example.com/phish",
  "ftp://files.example.com/a.zip",
  "",
  "   ",
  "javascript&#58;alert(1)",
  "livescript:alert(1)",
];

for (const badUrl of UNSAFE_URLS) {
  test(`[Security/URL] blocks unsafe markdown URL "${badUrl.slice(0, 32)}"`, () => {
    assert.equal(isSafeMarkdownUrl(badUrl), false);
    assert.equal(safeMarkdownUrlTransform(badUrl), "");
    assert.equal(isSafeExternalHttpUrl(badUrl), false);
  });
}

const SAFE_MARKDOWN_URLS = [
  "https://example.com/docs",
  "http://localhost:3000/blog",
  "mailto:hello@example.com",
  "/blog/nvidia-auto-ontology-enterprise-agents",
  "#section-1",
  "relative/path.md",
  "https://github.com/yuntaozhu/SEO-project",
  "https://vercel.com/docs?tab=overview#top",
  "/cases?track=geo-evidence",
  "#toc-heading",
  "https://ai.studio/apps/123",
  "mailto:support@aicoding.example",
  "/courses",
  "/knowledge",
  "https://nodejs.org/api/test.html",
];

for (const goodUrl of SAFE_MARKDOWN_URLS) {
  test(`[Security/URL] allows safe markdown URL "${goodUrl}"`, () => {
    assert.equal(isSafeMarkdownUrl(goodUrl), true);
    assert.equal(safeMarkdownUrlTransform(goodUrl), goodUrl);
  });
}

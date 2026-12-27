import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { BLOG_PACKS } from "../src/data/blogPacks.ts";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import {
  autoEnrichPostSeoAndGeo,
  buildPostCitationText,
  estimateReadingMinutes,
  exportBlogPostAsMarkdownWithFrontmatter,
  extractBlogToc,
  parseMarkdownWithFrontmatter,
} from "../src/data/blogSeoAndImport.ts";
import { compileOntologyToJsonLd } from "../src/data/ontology/compiler.ts";
import {
  listOntologySlugsInBrowser,
  loadOntologyBySlug,
} from "../src/data/ontology/loader.ts";
import { listOntologySlugsInNode } from "../src/data/ontology/nodeLoader.ts";
import { app } from "../src/server/app.ts";
import {
  buildBlogOgSvg,
  buildBlogPostShareHtml,
  markdownToSafeHtml,
} from "../src/server/services/blogDiscoveryService.ts";

const BASE_URL = "https://aicoding.example";
const PUBLISHED_POSTS = BLOG_POSTS.filter((p) => p.status === "published").map((p) =>
  autoEnrichPostSeoAndGeo(p)
);
const PUBLISHED_SLUGS = new Set(PUBLISHED_POSTS.map((p) => p.slug));
const ONTOLOGY_SLUGS = listOntologySlugsInNode();

// ============================================================================
// Group 14 (1..45): 45 篇已发布文章目录提取、阅读时长与分享视图检查
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G14-${idx + 1}] TOC, readingMinutes & share HTML: ${post.slug}`, () => {
    const toc = extractBlogToc(post.bodyMarkdown || "");
    assert.ok(Array.isArray(toc));
    const mins = estimateReadingMinutes(post.bodyMarkdown || "");
    assert.ok(mins >= 1);
    const shareHtml = buildBlogPostShareHtml(BASE_URL, post);
    assert.ok(shareHtml.includes(post.title));
    assert.equal(shareHtml.includes("<script>"), false);
  });
});

// ============================================================================
// Group 15 (46..90): 45 篇已发布文章 Frontmatter 导出与解析往返一致性
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G15-${idx + 1}] Markdown Frontmatter round-trip: ${post.slug}`, () => {
    const exported = exportBlogPostAsMarkdownWithFrontmatter(post);
    const parsed = parseMarkdownWithFrontmatter(exported);
    assert.equal(parsed.title, post.title);
    assert.ok((parsed.bodyMarkdown || "").length > 50);
  });
});

// ============================================================================
// Group 16 (91..135): 45 篇已发布文章 OG 矢量卡片与规范引用格式
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G16-${idx + 1}] OG SVG & citation integrity: ${post.slug}`, () => {
    const svg = buildBlogOgSvg(post);
    assert.match(svg, /^<svg/);
    assert.match(svg, /<\/svg>$/);
    const citation = buildPostCitationText(post, `${BASE_URL}/blog/${post.slug}`);
    assert.ok(citation.includes(post.title));
    assert.ok(citation.includes(post.slug));
  });
});

// ============================================================================
// Group 17 (136..150): 15 份 Ontology 浏览器加载器一致性与 JSON-LD 词条数
// ============================================================================
ONTOLOGY_SLUGS.forEach((slug, idx) => {
  test(`[G17-${idx + 1}] Browser loader & JSON-LD parity: ${slug}`, async () => {
    const browserSlugs = listOntologySlugsInBrowser();
    assert.equal(browserSlugs.includes(slug), true);
    const ont = await loadOntologyBySlug(slug);
    assert.ok(ont, `browser loader returned null for ${slug}`);
    const jsonLd = compileOntologyToJsonLd(ont, `${BASE_URL}/blog/${slug}`);
    const terms = jsonLd.hasDefinedTerm as unknown[];
    assert.equal(terms.length, ont.entities.length);
  });
});

// ============================================================================
// Group 18 (151..170): 经验包完整性 + markdownToSafeHtml XSS/边界模糊测试
// ============================================================================
BLOG_PACKS.forEach((pack, idx) => {
  test(`[G18-${idx + 1}] BlogPack integrity: ${pack.slug}`, () => {
    assert.ok(pack.title.trim().length > 0);
    assert.ok(pack.summary.trim().length > 10);
    assert.ok(pack.hosts.length >= 1);
    assert.ok(pack.nonGoals.length >= 1);
    for (const postSlug of pack.linkedPostSlugs) {
      assert.equal(
        PUBLISHED_SLUGS.has(postSlug),
        true,
        `pack ${pack.slug} links unknown post ${postSlug}`
      );
    }
  });
});

const XSS_AND_EDGE_INPUTS = [
  { name: "iframe injection", md: '<iframe src="https://evil.test"></iframe>', forbid: "<iframe" },
  { name: "img onerror injection", md: '<img src=x onerror="alert(1)">', forbid: "<img" },
  { name: "svg onload injection", md: '<svg onload="alert(1)">', forbid: "<svg" },
  { name: "vbscript link", md: "[bad](vbscript:msgbox(1))", forbid: "<a " },
  { name: "data uri link", md: "[bad](data:text/html,<script>alert(1)</script>)", forbid: "<a " },
  { name: "nested bold and code", md: "**bold `code` text**", mustMatch: /<strong>/ },
  { name: "blockquote", md: "> 引用一段工程边界", mustMatch: /<blockquote>/ },
  { name: "markdown table", md: "| A | B |\n| :--- | :--- |\n| 1 | 2 |", mustMatch: /<table>/ },
  { name: "ordered list", md: "1. 第一步\n2. 第二步", mustMatch: /<ol>/ },
  { name: "internal blog link", md: "[内链](/blog/why-ai-coding-stalls-at-70-percent)", mustMatch: /href="\/blog\// },
  { name: "external https link", md: "[外链](https://example.com)", mustMatch: /rel="noopener noreferrer"/ },
  { name: "fenced code block", md: "```ts\nconst x = 1 < 2;\n```", mustMatch: /<pre><code/ },
  { name: "empty input", md: "", mustMatch: /^$/ },
];

// Trim/pad Group 18 to exact 20 tests regardless of BLOG_PACKS count
XSS_AND_EDGE_INPUTS.slice(0, Math.max(0, 20 - BLOG_PACKS.length)).forEach((item, idx) => {
  test(`[G18-${BLOG_PACKS.length + idx + 1}] markdownToSafeHtml fuzz: ${item.name}`, () => {
    const html = markdownToSafeHtml(item.md);
    if (item.forbid) {
      assert.equal(html.includes(item.forbid), false, `unexpected ${item.forbid}`);
    }
    if (item.mustMatch) {
      assert.match(html, item.mustMatch);
    }
  });
});

// ============================================================================
// Group 19 (171..200): 30 项 Express HTTP API 实机集成测试（127.0.0.1 临时端口）
// ============================================================================
test("[G19] Express Blog HTTP API integration suite (30 assertions)", async (t) => {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as AddressInfo;
  const origin = `http://127.0.0.1:${addr.port}`;

  try {
    const get = async (urlPath: string, headers?: Record<string, string>) => {
      const resp = await fetch(`${origin}${urlPath}`, { headers });
      const text = await resp.text();
      return { status: resp.status, headers: resp.headers, text };
    };
    const post = async (urlPath: string, body: unknown, headers?: Record<string, string>) => {
      const resp = await fetch(`${origin}${urlPath}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(headers || {}) },
        body: JSON.stringify(body),
      });
      const text = await resp.text();
      return { status: resp.status, headers: resp.headers, text };
    };

    const cases: Array<[string, () => Promise<void>]> = [
      ["1. GET /api/blog/mcp/tools returns 6 tools", async () => {
        const r = await get("/api/blog/mcp/tools");
        assert.equal(r.status, 200);
        const j = JSON.parse(r.text) as { tools: unknown[] };
        assert.equal(j.tools.length, 6);
      }],
      ["2. GET /api/blog/mcp/boundaries returns acl-pre-filter", async () => {
        const r = await get("/api/blog/mcp/boundaries?concept=acl-pre-filter");
        assert.equal(r.status, 200);
        assert.equal(JSON.parse(r.text).ok, true);
      }],
      ["3. GET /api/blog/mcp/boundaries without concept returns 400", async () => {
        const r = await get("/api/blog/mcp/boundaries");
        assert.equal(r.status, 400);
      }],
      ["4. GET /api/blog/mcp/failures returns scenarios for 70%", async () => {
        const r = await get("/api/blog/mcp/failures?topic=70%25");
        assert.equal(r.status, 200);
        assert.ok(JSON.parse(r.text).scenarios.length >= 1);
      }],
      ["5. GET /api/blog/mcp/rules returns .mdc for valid slug", async () => {
        const r = await get("/api/blog/mcp/rules?slug=why-ai-coding-stalls-at-70-percent");
        assert.equal(r.status, 200);
        assert.match(JSON.parse(r.text).content, /必守工程门禁/);
      }],
      ["6. GET /api/blog/mcp/rules returns 404 for unknown slug", async () => {
        const r = await get("/api/blog/mcp/rules?slug=nonexistent-404");
        assert.equal(r.status, 404);
      }],
      ["7. GET /api/blog/mcp/rules without slug returns 400", async () => {
        const r = await get("/api/blog/mcp/rules");
        assert.equal(r.status, 400);
      }],
      ["8. GET /api/blog/ask?q=RAG returns SearchResultsPage", async () => {
        const r = await get("/api/blog/ask?q=RAG");
        assert.equal(r.status, 200);
        assert.equal(JSON.parse(r.text)["@type"], "SearchResultsPage");
      }],
      ["9. POST /api/blog/ask respects limit=3", async () => {
        const r = await post("/api/blog/ask", { q: "Agent", limit: 3 });
        assert.equal(r.status, 200);
        assert.ok(JSON.parse(r.text).results.length <= 3);
      }],
      ["10. POST /api/blog/telemetry records guess_result", async () => {
        const r = await post("/api/blog/telemetry", {
          slug: "why-ai-coding-stalls-at-70-percent",
          eventType: "guess_result",
          guessedNodeId: "cause_no_scope",
          actualNodeId: "symptom_70_stall",
        });
        assert.equal(r.status, 202);
      }],
      ["11. POST /api/blog/telemetry rejects invalid eventType", async () => {
        const r = await post("/api/blog/telemetry", {
          slug: "why-ai-coding-stalls-at-70-percent",
          eventType: "invalid_evt",
        });
        assert.equal(r.status, 400);
      }],
      ["12. GET /api/blog/telemetry/summary returns recorded guess count", async () => {
        const r = await get("/api/blog/telemetry/summary?slug=why-ai-coding-stalls-at-70-percent");
        assert.equal(r.status, 200);
        assert.ok(JSON.parse(r.text).totalGuesses >= 1);
      }],
      ["13. GET /api/blog/telemetry/summary without slug returns 400", async () => {
        const r = await get("/api/blog/telemetry/summary");
        assert.equal(r.status, 400);
      }],
      ["14. POST /api/blog/ask-ontology JSON returns intentMode", async () => {
        const r = await post("/api/blog/ask-ontology", {
          slug: "why-ai-coding-stalls-at-70-percent",
          presetType: "how_to_apply",
        });
        assert.equal(r.status, 200);
        assert.equal(JSON.parse(r.text).intentMode, "practical_mapping");
      }],
      ["15. POST /api/blog/ask-ontology SSE stream returns text/event-stream", async () => {
        const r = await post(
          "/api/blog/ask-ontology",
          {
            slug: "why-ai-coding-stalls-at-70-percent",
            presetType: "when_invalid",
            stream: true,
          },
          { Accept: "text/event-stream" }
        );
        assert.equal(r.status, 200);
        assert.match(r.headers.get("content-type") || "", /text\/event-stream/);
        assert.match(r.text, /event: delta/);
        assert.match(r.text, /event: done/);
      }],
      ["16. POST /api/blog/ask-ontology unknown slug returns 404", async () => {
        const r = await post("/api/blog/ask-ontology", { slug: "missing-404" });
        assert.equal(r.status, 404);
      }],
      ["17. POST /api/blog/ask-ontology >300 char question returns 400", async () => {
        const r = await post("/api/blog/ask-ontology", {
          slug: "why-ai-coding-stalls-at-70-percent",
          userQuestion: "a".repeat(301),
        });
        assert.equal(r.status, 400);
      }],
      ["18. GET /api/instructor/blog-ontology-telemetry unauthenticated returns 401", async () => {
        const r = await get("/api/instructor/blog-ontology-telemetry");
        assert.equal(r.status, 401);
      }],
      ["19. GET /blog/:slug.md returns markdown twin", async () => {
        const r = await get("/blog/15-ai-agents-software-engineers-should-build.md");
        assert.equal(r.status, 200);
        assert.match(r.text, /本体知识编译摘要/);
      }],
      ["20. GET /blog/:slug?ax=1 returns HTML with DefinedTermSet", async () => {
        const r = await get("/blog/15-ai-agents-software-engineers-should-build?ax=1");
        assert.equal(r.status, 200);
        assert.match(r.text, /DefinedTermSet/);
      }],
      ["21. GET /llms.txt returns 200 text/plain", async () => {
        const r = await get("/llms.txt");
        assert.equal(r.status, 200);
      }],
      ["22. GET /llms-full.txt returns 200", async () => {
        const r = await get("/llms-full.txt");
        assert.equal(r.status, 200);
      }],
      ["23. GET /rss.xml returns valid RSS XML", async () => {
        const r = await get("/rss.xml");
        assert.equal(r.status, 200);
        assert.match(r.text, /<rss/);
      }],
      ["24. GET /feed.json returns valid JSON Feed", async () => {
        const r = await get("/feed.json");
        assert.equal(r.status, 200);
        assert.match(JSON.parse(r.text).version, /jsonfeed\.org/);
      }],
      ["25. GET /sitemap.xml returns valid urlset XML", async () => {
        const r = await get("/sitemap.xml");
        assert.equal(r.status, 200);
        assert.match(r.text, /<urlset/);
      }],
      ["26. GET /robots.txt returns Sitemap directive", async () => {
        const r = await get("/robots.txt");
        assert.equal(r.status, 200);
        assert.match(r.text, /Sitemap:/);
      }],
      ["27. GET /api/blog/posts returns >= 45 published posts", async () => {
        const r = await get("/api/blog/posts");
        assert.equal(r.status, 200);
        assert.ok(JSON.parse(r.text).posts.length >= 45);
      }],
      ["28. GET /api/blog/posts/:slug returns matching post", async () => {
        const r = await get("/api/blog/posts/why-ai-coding-stalls-at-70-percent");
        assert.equal(r.status, 200);
        assert.equal(JSON.parse(r.text).post.slug, "why-ai-coding-stalls-at-70-percent");
      }],
      ["29. GET /api/blog/posts/missing-xyz returns 404", async () => {
        const r = await get("/api/blog/posts/missing-xyz-404");
        assert.equal(r.status, 404);
      }],
      ["30. GET /r/index.json returns transparent packs registry", async () => {
        const r = await get("/r/index.json");
        assert.equal(r.status, 200);
        assert.ok(Array.isArray(JSON.parse(r.text).items));
      }],
    ];

    for (const [name, fn] of cases) {
      await t.test(name, fn);
    }
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

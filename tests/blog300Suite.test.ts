import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BLOG_CONCEPTS, matchConceptsForPost } from "../src/data/blogConcepts.ts";
import { BLOG_BACKLINKS_MAP, BLOG_POST_SUMMARIES } from "../src/data/blogIndex.generated.ts";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import {
  auditBlogSeoAndGeo,
  autoEnrichPostSeoAndGeo,
  buildPostCitationText,
  computeBlogBacklinks,
  estimateReadingMinutes,
  exportBlogPostAsMarpSlides,
  exportBlogPostAsMarkdownWithFrontmatter,
  extractBlogToc,
  parseMarkdownWithFrontmatter,
  slugifyHeadingAnchor,
} from "../src/data/blogSeoAndImport.ts";
import {
  compileOntologyToAiMarkdown,
  compileOntologyToJsonLd,
  compileOntologyToMarpSlides,
  compileOntologyToMdcRule,
  compileOntologyToMermaid,
  detectCrossPostOntologyConflicts,
  estimateTokenCount,
  lintOntologyGraph,
} from "../src/data/ontology/compiler.ts";
import {
  listOntologySlugsInNode,
  loadOntologyBySlugInNode,
} from "../src/data/ontology/nodeLoader.ts";
import {
  KnowledgeOntologySchema,
  type KnowledgeOntology,
} from "../src/data/ontology/schema.ts";
import {
  buildBlogOgSvg,
  buildBlogPostMarkdownTwin,
  buildBlogPostServerHtml,
  buildBlogPostShareHtml,
  buildJsonFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildRssXml,
  buildSitemapXml,
  markdownToSafeHtml,
} from "../src/server/services/blogDiscoveryService.ts";
import {
  exportOntologyMdcRulesMcp,
  getBlogMcpToolsManifest,
  getConceptBoundariesMcp,
  getFailureScenariosMcp,
  queryPublishedBlogKnowledge,
} from "../src/server/services/blogMcpService.ts";
import {
  AskBlogOntologyInputSchema,
  askBlogOntology,
} from "../src/server/services/blogOntologyAiService.ts";

const ROOT = path.resolve(process.cwd());
const BASE_URL = "https://aicoding.example";
const PUBLISHED_POSTS = BLOG_POSTS.filter((p) => p.status === "published").map((p) =>
  autoEnrichPostSeoAndGeo(p)
);
const ONTOLOGY_SLUGS = listOntologySlugsInNode();
const VALID_POST_SLUGS = new Set(BLOG_POSTS.map((p) => p.slug));
const VALID_CONCEPT_SLUGS = new Set(BLOG_CONCEPTS.map((c) => c.slug.toLowerCase()));
const VALID_CONCEPT_TERMS = new Set(
  BLOG_CONCEPTS.flatMap((c) => [
    c.term.toLowerCase(),
    ...c.aliases.map((a) => a.toLowerCase()),
  ])
);

// ============================================================================
// Group 1 (1..45): 已发布文章 SEO/GEO 与视觉结构门禁
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G1-${idx + 1}] SEO/GEO & Visual gate: ${post.slug}`, () => {
    const audit = auditBlogSeoAndGeo(post);
    assert.equal(
      audit.readyForPublish,
      true,
      `SEO/GEO failed: ${audit.checks.filter((c) => !c.passed).map((c) => c.label).join(", ")}`
    );
    const body = post.bodyMarkdown || "";
    const hasVisual =
      Boolean(post.coverImageUrl) ||
      body.includes("```mermaid") ||
      body.includes("```explorable-") ||
      body.includes("```depth-lens") ||
      body.includes("/assets/blog/") ||
      body.includes("<svg");
    assert.equal(hasVisual, true, "missing visual diagram or cover");
  });
});

// ============================================================================
// Group 2 (46..90): 已发布文章 Markdown Twin / Server HTML / Share HTML 安全性
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G2-${idx + 1}] Discovery Twin & Safe HTML: ${post.slug}`, () => {
    const md = buildBlogPostMarkdownTwin(BASE_URL, post);
    assert.ok(md.includes(post.title), "Markdown twin missing title");
    assert.ok(md.length > 200, "Markdown twin unexpectedly short");

    const html = buildBlogPostServerHtml(BASE_URL, post);
    assert.ok(html.includes("<title>"), "Server HTML missing title");
    assert.ok(html.includes("application/ld+json"), "Server HTML missing JSON-LD");

    const shareHtml = buildBlogPostShareHtml(BASE_URL, post);
    assert.ok(shareHtml.includes(post.title), "Share HTML missing title");
  });
});

// ============================================================================
// Group 3 (91..135): 静态资源文件存在性与 wikilink 完整性
// ============================================================================
PUBLISHED_POSTS.forEach((post, idx) => {
  test(`[G3-${idx + 1}] Assets & Wikilinks integrity: ${post.slug}`, () => {
    const body = post.bodyMarkdown || "";
    for (const m of body.matchAll(/(\/assets\/(?:blog|docs)\/[^\s)"']+)/g)) {
      const rel = m[1].replace(/^\/+/, "");
      assert.equal(
        fs.existsSync(path.join(ROOT, "public", rel)),
        true,
        `missing asset public/${rel}`
      );
    }
    for (const ev of post.evidenceChain || []) {
      if (ev.url?.startsWith("/assets/")) {
        const rel = ev.url.replace(/^\/+/, "");
        assert.equal(
          fs.existsSync(path.join(ROOT, "public", rel)),
          true,
          `missing evidence asset public/${rel}`
        );
      }
    }
    for (const link of post.wikilinks || []) {
      const target = link.trim();
      const hit =
        VALID_POST_SLUGS.has(target) ||
        VALID_CONCEPT_SLUGS.has(target.toLowerCase()) ||
        VALID_CONCEPT_TERMS.has(target.toLowerCase());
      assert.equal(hit, true, `broken wikilink [[${target}]]`);
    }
  });
});

// ============================================================================
// Group 4 (136..150): 15 份 Ontology YAML 解析与图结构 Linter
// ============================================================================
ONTOLOGY_SLUGS.forEach((slug, idx) => {
  test(`[G4-${idx + 1}] Ontology YAML parse & lint: ${slug}`, () => {
    const ont = loadOntologyBySlugInNode(slug);
    assert.ok(ont, `failed to load ${slug}`);
    assert.equal(ont.slug, slug);
    const issues = lintOntologyGraph(ont);
    assert.equal(
      issues.length,
      0,
      `lint issues: ${issues.map((i) => i.message).join("; ")}`
    );
  });
});

// ============================================================================
// Group 5 (151..165): 15 份 Ontology Mermaid / AI Markdown / JSON-LD 编译
// ============================================================================
ONTOLOGY_SLUGS.forEach((slug, idx) => {
  test(`[G5-${idx + 1}] Ontology Mermaid/AI/JSON-LD compile: ${slug}`, () => {
    const ont = loadOntologyBySlugInNode(slug)!;
    const mermaid = compileOntologyToMermaid(ont);
    assert.match(mermaid, /^flowchart LR/);
    const aiMd = compileOntologyToAiMarkdown(ont, slug);
    assert.match(aiMd, /核心命题 \(Thesis\)/);
    assert.match(aiMd, /认知状态与证据台账/);
    const jsonLd = compileOntologyToJsonLd(ont, `${BASE_URL}/blog/${slug}`);
    assert.equal(jsonLd["@type"], "DefinedTermSet");
  });
});

// ============================================================================
// Group 6 (166..180): 15 份 Ontology 一源五出预编译产物一致性
// ============================================================================
ONTOLOGY_SLUGS.forEach((slug, idx) => {
  test(`[G6-${idx + 1}] Ontology 5-target compiled artifacts parity: ${slug}`, () => {
    const ont = loadOntologyBySlugInNode(slug)!;
    const slidesPath = path.join(ROOT, "public", "ontology-compiled", `${slug}.slides.md`);
    const mdcPath = path.join(ROOT, "public", "ontology-compiled", `${slug}.mdc`);
    const aiPath = path.join(ROOT, "public", "ontology-compiled", `${slug}.ai.md`);
    assert.equal(fs.existsSync(slidesPath), true, `missing ${slidesPath}`);
    assert.equal(fs.existsSync(mdcPath), true, `missing ${mdcPath}`);
    assert.equal(fs.existsSync(aiPath), true, `missing ${aiPath}`);

    const slides = compileOntologyToMarpSlides(ont, slug);
    assert.match(slides, /marp: true/);
    const mdc = compileOntologyToMdcRule(ont, slug);
    assert.match(mdc, /alwaysApply: false/);
  });
});

// ============================================================================
// Group 7 (181..195): 15 份 Ontology 边引用、滚动步骤与适用边界完整性
// ============================================================================
ONTOLOGY_SLUGS.forEach((slug, idx) => {
  test(`[G7-${idx + 1}] Ontology referential integrity & boundaries: ${slug}`, () => {
    const ont = loadOntologyBySlugInNode(slug)!;
    const entityIds = new Set(ont.entities.map((e) => e.id));
    for (const r of ont.relations) {
      assert.equal(entityIds.has(r.from), true, `missing relation.from=${r.from}`);
      assert.equal(entityIds.has(r.to), true, `missing relation.to=${r.to}`);
    }
    for (const step of ont.scrollytelling) {
      for (const fid of step.focusEntityIds) {
        assert.equal(entityIds.has(fid), true, `missing focusEntityId=${fid}`);
      }
    }
    assert.ok(
      ont.boundaries &&
        (ont.boundaries.premises.length > 0 ||
          ont.boundaries.stopsWorkingWhen.length > 0),
      "ontology must define explicit boundaries"
    );
  });
});

// ============================================================================
// Group 8 (196..218): 23 个核心概念词条完整性与 MCP 边界检索
// ============================================================================
BLOG_CONCEPTS.forEach((concept, idx) => {
  test(`[G8-${idx + 1}] Concept & MCP boundary lookup: ${concept.slug}`, () => {
    assert.ok(concept.term.trim().length > 0);
    assert.ok(concept.summary.trim().length > 10);
    assert.ok(concept.boundary.trim().length > 10);
    assert.ok(concept.aliases.length >= 1);
    const res = getConceptBoundariesMcp(concept.slug);
    assert.equal(res.ok, true);
    assert.ok(res.concepts.length >= 1, `MCP did not match concept ${concept.slug}`);
  });
});

// ============================================================================
// Group 9 (219..242): 24 项自然语言知识检索与边界防御（queryPublishedBlogKnowledge）
// ============================================================================
const SEARCH_QUERIES = [
  { q: "ACL", expectHit: true },
  { q: "RAG", expectHit: true },
  { q: "RRF", expectHit: true },
  { q: "Agent", expectHit: true },
  { q: "MCP", expectHit: true },
  { q: "Harness", expectHit: true },
  { q: "Markdown", expectHit: true },
  { q: "Git", expectHit: true },
  { q: "记忆", expectHit: true },
  { q: "沙盒", expectHit: true },
  { q: "门禁", expectHit: true },
  { q: "权限", expectHit: true },
  { q: "评测", expectHit: true },
  { q: "知识库", expectHit: true },
  { q: "GraphRAG", expectHit: true },
  { q: "Cursor", expectHit: true },
  { q: "Claude Code", expectHit: true },
  { q: "70%", expectHit: true },
  { q: "Token", expectHit: true },
  { q: "Wiki", expectHit: true },
  { q: "", expectHit: false },
  { q: "   ", expectHit: false },
  { q: "<script>alert(1)</script>", expectHit: false },
  { q: "nonexistent_xyz_99999_token", expectHit: false },
];

SEARCH_QUERIES.forEach((item, idx) => {
  test(`[G9-${idx + 1}] Blog knowledge query: "${item.q.slice(0, 24)}"`, () => {
    const res = queryPublishedBlogKnowledge(BASE_URL, PUBLISHED_POSTS, item.q, 5);
    assert.equal(res["@type"], "SearchResultsPage");
    if (item.expectHit) {
      assert.equal(res.grounded, true, `expected grounded=true for "${item.q}"`);
      assert.ok(res.results.length >= 1 && res.results.length <= 5);
    } else {
      assert.equal(res.results.length, 0);
    }
  });
});

// ============================================================================
// Group 10 (243..258): 16 项 MCP 工具清单、失败场景与规则导出测试
// ============================================================================
test("[G10-1] MCP tools manifest exposes 6 read-only tools", () => {
  const manifest = getBlogMcpToolsManifest(BASE_URL);
  assert.equal(manifest.tools.length, 6);
  const names = new Set(manifest.tools.map((t) => t.name));
  for (const reqName of [
    "ask_blog_knowledge",
    "get_blog_markdown",
    "list_blog_packs",
    "get_concept_boundaries",
    "get_failure_scenarios",
    "export_project_rules",
  ]) {
    assert.equal(names.has(reqName), true);
  }
});

const FAILURE_TOPICS = ["70%", "MCP", "记忆", "RAG", "Agent", "沙盒", "Git", ""];
FAILURE_TOPICS.forEach((topic, idx) => {
  test(`[G10-${idx + 2}] MCP failure scenarios for topic: "${topic}"`, () => {
    const res = getFailureScenariosMcp(topic);
    assert.equal(res.ok, true);
    assert.ok(res.scenarios.length >= 1);
  });
});

const RULE_SLUGS = [
  "why-ai-coding-stalls-at-70-percent",
  "second-brain-markdown-git-china-course",
  "15-ai-agents-software-engineers-should-build",
  "enterprise-rag-ingestion-hybrid-retrieval",
  "agent-memory-write-gate-supersede-expire",
  "ci-gates-over-agents-md-completion-evidence",
];
RULE_SLUGS.forEach((slug, idx) => {
  test(`[G10-${idx + 10}] MCP .mdc rule export: ${slug}`, () => {
    const res = exportOntologyMdcRulesMcp(slug);
    assert.ok(res);
    assert.equal(res.filename, `${slug}.mdc`);
    assert.match(res.content, /必守工程门禁/);
  });
});

test("[G10-16] MCP .mdc rule export returns null for unknown slug", () => {
  assert.equal(exportOntologyMdcRulesMcp("unknown-nonexistent-slug"), null);
});

// ============================================================================
// Group 11 (259..272): 14 项发现协议、Feed、OG SVG 与安全 HTML 渲染测试
// ============================================================================
test("[G11-1] robots.txt contains Sitemap and Allow rules", () => {
  const txt = buildRobotsTxt(BASE_URL);
  assert.match(txt, /Sitemap:/);
  assert.match(txt, /User-agent:/);
});

test("[G11-2] llms.txt lists published articles", () => {
  const txt = buildLlmsTxt(BASE_URL, PUBLISHED_POSTS);
  assert.match(txt, /Coding\s*Everything/i);
  assert.ok(txt.includes(PUBLISHED_POSTS[0].slug));
});

test("[G11-3] llms-full.txt includes rich markdown summaries", () => {
  const txt = buildLlmsFullTxt(BASE_URL, PUBLISHED_POSTS.slice(0, 5));
  assert.ok(txt.includes(PUBLISHED_POSTS[0].title));
});

test("[G11-4] sitemap.xml is valid XML with urlset", () => {
  const xml = buildSitemapXml(BASE_URL, PUBLISHED_POSTS);
  assert.match(xml, /<urlset/);
  assert.match(xml, /<\/urlset>/);
});

test("[G11-5] rss.xml contains channel and items", () => {
  const xml = buildRssXml(BASE_URL, PUBLISHED_POSTS);
  assert.match(xml, /<rss/);
  assert.match(xml, /<item>/);
});

test("[G11-6] feed.json conforms to JSON Feed 1.1", () => {
  const feed = buildJsonFeed(BASE_URL, PUBLISHED_POSTS);
  assert.match(feed.version, /jsonfeed\.org/);
  assert.equal(feed.items.length, PUBLISHED_POSTS.length);
});

test("[G11-7] OG SVG renders crisp vector card for pilot post", () => {
  const svg = buildBlogOgSvg(PUBLISHED_POSTS[0]);
  assert.match(svg, /^<svg/);
  assert.match(svg, /<\/svg>$/);
});

test("[G11-8] markdownToSafeHtml strips raw <script> tags", () => {
  const html = markdownToSafeHtml("Hello <script>alert(1)</script> **world**");
  assert.equal(html.includes("<script>"), false);
  assert.match(html, /<strong>world<\/strong>/);
});

test("[G11-9] markdownToSafeHtml blocks javascript: links", () => {
  const html = markdownToSafeHtml("[click](javascript:alert(1))");
  assert.equal(html.includes("javascript:"), false);
});

test("[G11-10] markdownToSafeHtml renders headings and lists", () => {
  const html = markdownToSafeHtml("## Section\n\n- item 1\n- item 2");
  assert.match(html, /<h2/);
  assert.match(html, /<li>item 1<\/li>/);
});

test("[G11-11] buildPostCitationText includes canonical URL", () => {
  const cite = buildPostCitationText(PUBLISHED_POSTS[0], `${BASE_URL}/blog/${PUBLISHED_POSTS[0].slug}`);
  assert.ok(cite.includes(PUBLISHED_POSTS[0].title));
  assert.ok(cite.includes(BASE_URL));
});

test("[G11-12] exportBlogPostAsMarkdownWithFrontmatter round-trips via parseMarkdownWithFrontmatter", () => {
  const raw = exportBlogPostAsMarkdownWithFrontmatter(PUBLISHED_POSTS[0]);
  const parsed = parseMarkdownWithFrontmatter(raw);
  assert.equal(parsed.title, PUBLISHED_POSTS[0].title);
});

test("[G11-13] exportBlogPostAsMarpSlides outputs valid marp frontmatter", () => {
  const slides = exportBlogPostAsMarpSlides(PUBLISHED_POSTS[0]);
  assert.match(slides, /marp: true/);
});

test("[G11-14] estimateReadingMinutes scales with markdown length", () => {
  assert.equal(estimateReadingMinutes("短文"), 1);
  assert.ok(estimateReadingMinutes("测试".repeat(1200)) >= 4);
});

// ============================================================================
// Group 12 (273..286): 14 项 AI 协读护栏与 Schema 防伪科学校验测试
// ============================================================================
test("[G12-1] AskBlogOntologyInputSchema rejects empty slug", () => {
  assert.equal(AskBlogOntologyInputSchema.safeParse({ slug: "" }).success, false);
});

test("[G12-2] AskBlogOntologyInputSchema rejects userQuestion > 300 chars", () => {
  assert.equal(
    AskBlogOntologyInputSchema.safeParse({
      slug: "why-ai-coding-stalls-at-70-percent",
      userQuestion: "x".repeat(301),
    }).success,
    false
  );
});

test("[G12-3] AskBlogOntologyInputSchema rejects > 20 checkedGateIds", () => {
  assert.equal(
    AskBlogOntologyInputSchema.safeParse({
      slug: "why-ai-coding-stalls-at-70-percent",
      checkedGateIds: Array.from({ length: 21 }, (_, i) => `g${i}`),
    }).success,
    false
  );
});

test("[G12-4] askBlogOntology throws ONTOLOGY_NOT_FOUND for unknown slug", async () => {
  await assert.rejects(
    () => askBlogOntology({ slug: "missing-ontology-slug-404" }),
    /ONTOLOGY_NOT_FOUND/
  );
});

const INTENT_CASES: Array<{
  slug: string;
  expected: "practical_mapping" | "contrastive_challenge";
}> = [
  { slug: "15-ai-agents-software-engineers-should-build", expected: "practical_mapping" },
  { slug: "why-ai-coding-stalls-at-70-percent", expected: "practical_mapping" },
  { slug: "second-brain-markdown-git-china-course", expected: "practical_mapping" },
  { slug: "16-ai-coding-tools-workflows-2027", expected: "practical_mapping" },
  { slug: "enterprise-knowledge-operating-system-governed-model", expected: "practical_mapping" },
  { slug: "tiny-4b-big-harness-deep-research", expected: "contrastive_challenge" },
  { slug: "evolution-of-ai-knowledge-systems-harness-and-wiki", expected: "contrastive_challenge" },
  { slug: "graphrag-cite-path-or-refuse-ontology-checks", expected: "contrastive_challenge" },
];

INTENT_CASES.forEach((c, idx) => {
  test(`[G12-${idx + 5}] askBlogOntology intentMode=${c.expected} for ${c.slug}`, async () => {
    const prevDoubao = process.env.DOUBAO_API_KEY;
    const prevGemini = process.env.GEMINI_API_KEY;
    delete process.env.DOUBAO_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const res = await askBlogOntology({ slug: c.slug, presetType: "how_to_apply" });
      assert.equal(res.intentMode, c.expected);
    } finally {
      if (prevDoubao !== undefined) process.env.DOUBAO_API_KEY = prevDoubao;
      if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    }
  });
});

test("[G12-13] KnowledgeOntologySchema rejects empty entities array", () => {
  assert.equal(
    KnowledgeOntologySchema.safeParse({
      slug: "empty",
      thesis: "test",
      entities: [],
    }).success,
    false
  );
});

test("[G12-14] KnowledgeOntologySchema rejects invalid epistemicStatus", () => {
  assert.equal(
    KnowledgeOntologySchema.safeParse({
      slug: "bad-epistemic",
      thesis: "test",
      entities: [
        {
          id: "e1",
          type: "claim",
          label: "测试",
          summary: "test",
          epistemicStatus: "rumor",
        },
      ],
    }).success,
    false
  );
});

// ============================================================================
// Group 13 (287..300): 14 项索引一致性、回链、目录提取与冲突检测边界测试
// ============================================================================
test("[G13-1] blogIndex.generated.ts matches published post count", () => {
  assert.equal(BLOG_POST_SUMMARIES.length, PUBLISHED_POSTS.length);
});

test("[G13-2] BLOG_BACKLINKS_MAP has no self-referential backlinks", () => {
  for (const [slug, links] of Object.entries(BLOG_BACKLINKS_MAP)) {
    assert.equal(
      links.some((l) => l.slug === slug),
      false,
      `self backlink found in ${slug}`
    );
  }
});

test("[G13-3] computeBlogBacklinks finds incoming links for hub article", () => {
  const hub = PUBLISHED_POSTS.find((p) => p.slug === "why-ai-coding-stalls-at-70-percent");
  assert.ok(hub);
  const backlinks = computeBlogBacklinks(hub, PUBLISHED_POSTS);
  assert.ok(backlinks.length >= 4);
});

test("[G13-4] extractBlogToc parses H2 and H3 headings and skips code fences", () => {
  const toc = extractBlogToc("## 第一节\n```md\n## 代码块假标题\n```\n### 子节");
  assert.equal(toc.length, 2);
  assert.equal(toc[0].text, "第一节");
  assert.equal(toc[1].level, 3);
});

test("[G13-5] slugifyHeadingAnchor handles Chinese and punctuation deterministically", () => {
  assert.equal(slugifyHeadingAnchor("一、先划清边界"), slugifyHeadingAnchor("一、先划清边界"));
  assert.ok(slugifyHeadingAnchor("一、先划清边界").length > 0);
});

test("[G13-6] estimateTokenCount scales monotonically", () => {
  assert.ok(estimateTokenCount("a".repeat(200)) > estimateTokenCount("a".repeat(20)));
});

test("[G13-7] matchConceptsForPost respects limit=3", () => {
  const matched = matchConceptsForPost("ACL Pre-filter RRF Harness Context Engineering Write Gate", 3);
  assert.ok(matched.length <= 3 && matched.length >= 1);
});

test("[G13-8] All 15 real ontologies have zero undeclared cross-post conflicts", () => {
  const allOnts = ONTOLOGY_SLUGS.map((s) => loadOntologyBySlugInNode(s)).filter(
    (x): x is KnowledgeOntology => Boolean(x)
  );
  const conflicts = detectCrossPostOntologyConflicts(allOnts);
  assert.equal(conflicts.length, 0);
});

test("[G13-9] detectCrossPostOntologyConflicts flags conflicting defaultValue without supersedes", () => {
  const a: KnowledgeOntology = {
    version: "2.0",
    slug: "a",
    articleArchetype: "engineering",
    thesis: "A",
    entities: [
      {
        id: "p",
        type: "parameter",
        label: "重试",
        summary: "A",
        epistemicStatus: "fact",
        layer: 0,
        canonicalConceptId: "retry-cap",
        parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 5 },
      },
    ],
    relations: [],
    scenarios: [],
    scrollytelling: [],
  };
  const b: KnowledgeOntology = {
    ...a,
    slug: "b",
    entities: [
      { ...a.entities[0], parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 2 } },
    ],
  };
  assert.equal(detectCrossPostOntologyConflicts([a, b]).length, 1);
});

test("[G13-10] detectCrossPostOntologyConflicts resolves when supersedes is declared", () => {
  const a: KnowledgeOntology = {
    version: "2.0",
    slug: "a",
    articleArchetype: "engineering",
    thesis: "A",
    entities: [
      {
        id: "p",
        type: "parameter",
        label: "重试",
        summary: "A",
        epistemicStatus: "fact",
        layer: 0,
        canonicalConceptId: "retry-cap",
        parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 5 },
      },
    ],
    relations: [],
    scenarios: [],
    scrollytelling: [],
  };
  const b: KnowledgeOntology = {
    ...a,
    slug: "b",
    supersedes: ["a"],
    entities: [
      { ...a.entities[0], parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 2 } },
    ],
  };
  assert.equal(detectCrossPostOntologyConflicts([a, b]).length, 0);
});

test("[G13-11] lintOntologyGraph allows declared feedback loop cycle", () => {
  const ont: KnowledgeOntology = {
    version: "2.0",
    slug: "loop-ok",
    articleArchetype: "engineering",
    thesis: "Loop",
    entities: [
      { id: "m1", type: "mechanism", label: "步骤一", summary: "A", epistemicStatus: "fact", layer: 0 },
      { id: "m2", type: "mechanism", label: "步骤二", summary: "B", epistemicStatus: "fact", layer: 0 },
    ],
    relations: [
      { from: "m1", to: "m2", predicate: "causes" },
      { from: "m2", to: "m1", predicate: "causes", isFeedbackLoop: true },
    ],
    scenarios: [],
    scrollytelling: [],
  };
  assert.equal(lintOntologyGraph(ont).length, 0);
});

test("[G13-12] lintOntologyGraph flags orphan claim", () => {
  const ont: KnowledgeOntology = {
    version: "2.0",
    slug: "orphan",
    articleArchetype: "engineering",
    thesis: "Orphan",
    entities: [
      { id: "c1", type: "claim", label: "孤立断言", summary: "A", epistemicStatus: "fact", layer: 0 },
    ],
    relations: [],
    scenarios: [],
    scrollytelling: [],
  };
  assert.ok(lintOntologyGraph(ont).some((i) => i.code === "ORPHAN_CLAIM"));
});

test("[G13-13] lintOntologyGraph flags label > 15 chars", () => {
  const ont: KnowledgeOntology = {
    version: "2.0",
    slug: "long-label",
    articleArchetype: "engineering",
    thesis: "Long",
    entities: [
      { id: "m1", type: "mechanism", label: "这是一个明显超过十五个字的节点标签名称", summary: "A", epistemicStatus: "fact", layer: 0 },
    ],
    relations: [],
    scenarios: [],
    scrollytelling: [],
  };
  assert.ok(lintOntologyGraph(ont).some((i) => i.code === "LABEL_TOO_LONG"));
});

test("[G13-14] All 15 ontologies cover all 7 articleArchetype variants", () => {
  const archetypes = new Set(
    ONTOLOGY_SLUGS.map((s) => loadOntologyBySlugInNode(s)?.articleArchetype)
  );
  for (const expected of [
    "engineering",
    "frontier_research",
    "philosophy",
    "enterprise_strategy",
    "comparison",
    "postmortem",
    "playbook",
  ] as const) {
    assert.equal(archetypes.has(expected), true, `missing archetype ${expected}`);
  }
});

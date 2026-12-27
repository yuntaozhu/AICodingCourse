import assert from "node:assert/strict";
import test from "node:test";
import { getBlogPostBySlug } from "../src/data/blogPosts.ts";
import {
  compileOntologyToAiMarkdown,
  compileOntologyToJsonLd,
  compileOntologyToMarpSlides,
  compileOntologyToMdcRule,
  compileOntologyToMermaid,
  detectCrossPostOntologyConflicts,
  lintOntologyGraph,
} from "../src/data/ontology/compiler.ts";
import {
  listOntologySlugsInNode,
  loadOntologyBySlugInNode,
} from "../src/data/ontology/nodeLoader.ts";
import type { KnowledgeOntology } from "../src/data/ontology/schema.ts";
import {
  buildBlogPostMarkdownTwin,
  buildBlogPostServerHtml,
} from "../src/server/services/blogDiscoveryService.ts";
import {
  exportOntologyMdcRulesMcp,
  getConceptBoundariesMcp,
  getFailureScenariosMcp,
} from "../src/server/services/blogMcpService.ts";
import { askBlogOntology } from "../src/server/services/blogOntologyAiService.ts";

test("Ontology pilots: all 5 diverse pilot YAML files parse cleanly and compile", () => {
  const slugs = listOntologySlugsInNode();
  assert.ok(slugs.length >= 5, `expected at least 5 pilot ontologies, got ${slugs.length}`);

  for (const slug of slugs) {
    const ont = loadOntologyBySlugInNode(slug);
    assert.ok(ont, `ontology missing for ${slug}`);
    assert.equal(ont.slug, slug);
    const issues = lintOntologyGraph(ont);
    assert.equal(
      issues.length,
      0,
      `pilot ontology ${slug} has lint issues: ${issues.map((i) => i.message).join("; ")}`
    );

    const mermaid = compileOntologyToMermaid(ont);
    assert.match(mermaid, /^flowchart LR/);

    const aiMd = compileOntologyToAiMarkdown(ont, slug);
    assert.match(aiMd, /核心命题 \(Thesis\)/);
    assert.match(aiMd, /认知状态与证据台账/);

    const jsonLd = compileOntologyToJsonLd(ont, `https://example.com/blog/${slug}`);
    assert.equal(jsonLd["@type"], "DefinedTermSet");
  }
});

test("Ontology Linter: detects orphan claims, undeclared cycles, and long labels", () => {
  const broken: KnowledgeOntology = {
    version: "1.0",
    slug: "broken-test",
    thesis: "Broken test ontology",
    entities: [
      {
        id: "c1",
        type: "claim",
        label: "这是一个明显超过十五个字的孤立断言标签测试",
        summary: "No incoming support edge.",
        epistemicStatus: "hypothesis",
        layer: 0,
      },
      {
        id: "m1",
        type: "mechanism",
        label: "机制A",
        summary: "Cycle node A",
        epistemicStatus: "fact",
        layer: 0,
      },
      {
        id: "m2",
        type: "mechanism",
        label: "机制B",
        summary: "Cycle node B",
        epistemicStatus: "fact",
        layer: 0,
      },
    ],
    relations: [
      { from: "m1", to: "m2", predicate: "causes" },
      { from: "m2", to: "m1", predicate: "causes" },
    ],
    scenarios: [],
    scrollytelling: [],
  };

  const issues = lintOntologyGraph(broken);
  const codes = new Set(issues.map((i) => i.code));
  assert.ok(codes.has("ORPHAN_CLAIM"), "should detect orphan claim");
  assert.ok(codes.has("UNDECLARED_CYCLE"), "should detect undeclared cycle");
  assert.ok(codes.has("LABEL_TOO_LONG"), "should detect label > 15 chars");
});

test("Ontology AI Ask: resolves intentMode and handles unconfigured keys honestly", async () => {
  const prevDoubao = process.env.DOUBAO_API_KEY;
  const prevGemini = process.env.GEMINI_API_KEY;
  delete process.env.DOUBAO_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const resEng = await askBlogOntology({
      slug: "15-ai-agents-software-engineers-should-build",
      presetType: "how_to_apply",
    });
    assert.equal(resEng.intentMode, "practical_mapping");
    assert.equal(resEng.provider, "unconfigured");

    const resResearch = await askBlogOntology({
      slug: "tiny-4b-big-harness-deep-research",
      presetType: "when_invalid",
    });
    assert.equal(resResearch.intentMode, "contrastive_challenge");
  } finally {
    if (prevDoubao !== undefined) process.env.DOUBAO_API_KEY = prevDoubao;
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
  }
});

test("Ontology Discovery Twin: .md and server HTML include compiled ontology for pilot post", () => {
  const post = getBlogPostBySlug("15-ai-agents-software-engineers-should-build");
  assert.ok(post, "pilot post should exist");

  const md = buildBlogPostMarkdownTwin("https://aicoding.example", post);
  assert.match(md, /本体知识编译摘要/);
  assert.match(md, /认知状态与证据台账/);

  const html = buildBlogPostServerHtml("https://aicoding.example", post);
  assert.match(html, /DefinedTermSet/);
  assert.match(html, /本体语义图谱/);
});

test("Ontology v3.0 5-Target Compiler & Conflict Detector", () => {
  const ont = loadOntologyBySlugInNode("why-ai-coding-stalls-at-70-percent");
  assert.ok(ont, "postmortem ontology should exist");

  const slides = compileOntologyToMarpSlides(ont, "为什么 70% 会失控");
  assert.match(slides, /marp: true/);
  assert.match(slides, /适用边界/);

  const mdc = compileOntologyToMdcRule(ont, "为什么 70% 会失控");
  assert.match(mdc, /必守工程门禁/);
  assert.match(mdc, /alwaysApply: false/);

  const postA: KnowledgeOntology = {
    version: "2.0",
    slug: "post-a",
    articleArchetype: "engineering",
    thesis: "A",
    entities: [
      {
        id: "p1",
        type: "parameter",
        label: "重试上限",
        summary: "A",
        epistemicStatus: "fact",
        layer: 0,
        canonicalConceptId: "bounded-retry",
        parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 8 },
      },
    ],
    relations: [],
    scenarios: [],
    scrollytelling: [],
  };
  const postB: KnowledgeOntology = {
    ...postA,
    slug: "post-b",
    entities: [
      {
        ...postA.entities[0],
        parameterSpec: { min: 1, max: 10, step: 1, defaultValue: 3 },
      },
    ],
  };

  const conflicts = detectCrossPostOntologyConflicts([postA, postB]);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].conceptId, "bounded-retry");

  const resolvedB: KnowledgeOntology = { ...postB, supersedes: ["post-a"] };
  assert.equal(detectCrossPostOntologyConflicts([postA, resolvedB]).length, 0);
});

test("Ontology MCP Constraints: boundaries, failures, and .mdc rules", () => {
  const boundaries = getConceptBoundariesMcp("acl-pre-filter");
  assert.equal(boundaries.ok, true);
  assert.ok(boundaries.concepts.length >= 1);

  const failures = getFailureScenariosMcp("70%");
  assert.equal(failures.ok, true);
  assert.ok(failures.scenarios.length >= 1);

  const rule = exportOntologyMdcRulesMcp("second-brain-markdown-git-china-course");
  assert.ok(rule, "should compile .mdc rule");
  assert.equal(rule.filename, "second-brain-markdown-git-china-course.mdc");
  assert.match(rule.content, /必守工程门禁/);
});

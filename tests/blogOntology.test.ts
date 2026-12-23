import assert from "node:assert/strict";
import test from "node:test";
import { getBlogPostBySlug } from "../src/data/blogPosts.ts";
import {
  compileOntologyToAiMarkdown,
  compileOntologyToJsonLd,
  compileOntologyToMermaid,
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

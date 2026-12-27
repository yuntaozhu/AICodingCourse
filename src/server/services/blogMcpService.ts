import { BLOG_CONCEPTS } from "../../data/blogConcepts.ts";
import { BLOG_PACKS } from "../../data/blogPacks.ts";
import type { BlogPostRecord } from "../../data/blogPosts.ts";
import { autoEnrichPostSeoAndGeo } from "../../data/blogSeoAndImport.ts";
import { compileOntologyToMdcRule } from "../../data/ontology/compiler.ts";
import {
  listOntologySlugsInNode,
  loadOntologyBySlugInNode,
} from "../../data/ontology/nodeLoader.ts";

export interface BlogAskResultItem {
  "@type": "BlogPosting";
  slug: string;
  name: string;
  headline: string;
  description: string;
  url: string;
  markdownUrl: string;
  dateModified: string;
  score: number;
  evidenceChain: NonNullable<BlogPostRecord["evidenceChain"]>;
}

export interface BlogAskResponse {
  "@context": "https://schema.org";
  "@type": "SearchResultsPage";
  query: string;
  grounded: boolean;
  totalResults: number;
  matchedConcepts: Array<{
    slug: string;
    term: string;
    summary: string;
    boundary: string;
  }>;
  matchedPacks: Array<{
    slug: string;
    title: string;
    registryUrl: string;
  }>;
  results: BlogAskResultItem[];
}

function tokenizeQuery(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[\s,，。；;、/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * 只读 NLWeb / MCP `ask` 检索实现：仅索引 published 博文，
 * 返回 Schema.org 结构化结果、概念界定与可核验证据链。
 */
export function queryPublishedBlogKnowledge(
  baseUrl: string,
  allPosts: BlogPostRecord[],
  rawQuery: string,
  limit = 5
): BlogAskResponse {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const query = rawQuery.trim();
  const safeLimit = Math.max(1, Math.min(10, Math.round(limit)));

  if (!query) {
    return {
      "@context": "https://schema.org",
      "@type": "SearchResultsPage",
      query: "",
      grounded: false,
      totalResults: 0,
      matchedConcepts: [],
      matchedPacks: [],
      results: [],
    };
  }

  const qLower = query.toLowerCase();
  const tokens = tokenizeQuery(query);
  const published = allPosts
    .filter((p) => p.status === "published")
    .map((p) => autoEnrichPostSeoAndGeo(p));

  const scoredPosts = published
    .map((post) => {
      const titleText = `${post.title} ${post.subtitle}`.toLowerCase();
      const metaText = `${post.summary} ${post.geoDirectAnswer || ""} ${post.tags.join(" ")}`.toLowerCase();
      const bodyText = post.bodyMarkdown.slice(0, 6000).toLowerCase();

      let score = 0;
      if (titleText.includes(qLower)) score += 12;
      if (metaText.includes(qLower)) score += 8;
      if (bodyText.includes(qLower)) score += 4;

      for (const tok of tokens) {
        if (titleText.includes(tok)) score += 5;
        if (metaText.includes(tok)) score += 3;
        if (bodyText.includes(tok)) score += 1;
      }

      return { post, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, safeLimit);

  const matchedConcepts = BLOG_CONCEPTS.filter((c) => {
    const hay = `${c.term} ${c.aliases.join(" ")} ${c.summary}`.toLowerCase();
    return hay.includes(qLower) || tokens.some((t) => hay.includes(t));
  })
    .slice(0, 4)
    .map((c) => ({
      slug: c.slug,
      term: c.term,
      summary: c.summary,
      boundary: c.boundary,
    }));

  const matchedPacks = BLOG_PACKS.filter((pack) => {
    const hay = `${pack.slug} ${pack.title} ${pack.summary}`.toLowerCase();
    return (
      hay.includes(qLower) ||
      tokens.some((t) => hay.includes(t)) ||
      scoredPosts.some((sp) => pack.linkedPostSlugs.includes(sp.post.slug))
    );
  })
    .slice(0, 3)
    .map((pack) => ({
      slug: pack.slug,
      title: pack.title,
      registryUrl: `${cleanBase}/r/${encodeURIComponent(pack.slug)}.json`,
    }));

  const results: BlogAskResultItem[] = scoredPosts.map(({ post, score }) => {
    const canonicalUrl = `${cleanBase}/blog/${encodeURIComponent(post.slug)}`;
    return {
      "@type": "BlogPosting",
      slug: post.slug,
      name: post.title,
      headline: post.title,
      description: post.geoDirectAnswer || post.summary,
      url: canonicalUrl,
      markdownUrl: `${canonicalUrl}.md`,
      dateModified: post.updatedAt,
      score,
      evidenceChain: post.evidenceChain || [],
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "SearchResultsPage",
    query,
    grounded: results.length > 0 || matchedConcepts.length > 0,
    totalResults: results.length,
    matchedConcepts,
    matchedPacks,
    results,
  };
}

/** 只读 MCP Tool 清单（兼容 NLWeb ask 协议） */
export function getBlogMcpToolsManifest(baseUrl: string) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  return {
    protocol: "nlweb-mcp-readonly/v1",
    endpoint: `${cleanBase}/api/blog/ask`,
    tools: [
      {
        name: "ask_blog_knowledge",
        description:
          "Query published engineering articles, concepts, and evidence chains using natural language or keywords.",
        method: "GET",
        url: `${cleanBase}/api/blog/ask?q={query}&limit={limit}`,
        inputSchema: {
          type: "object",
          properties: {
            q: { type: "string", description: "Search query or technical question" },
            limit: { type: "integer", minimum: 1, maximum: 10, default: 5 },
          },
          required: ["q"],
        },
      },
      {
        name: "get_blog_markdown",
        description: "Fetch the clean Markdown twin of a published article by slug.",
        method: "GET",
        url: `${cleanBase}/blog/{slug}.md`,
      },
      {
        name: "list_blog_packs",
        description: "List transparent shadcn/agentskills.io compatible skill packs.",
        method: "GET",
        url: `${cleanBase}/r/index.json`,
      },
      {
        name: "get_concept_boundaries",
        description:
          "Return the premises, known failure boundaries (stopsWorkingWhen), and matching ontology articles for a technical concept.",
        method: "GET",
        url: `${cleanBase}/api/blog/mcp/boundaries?concept={concept}`,
      },
      {
        name: "get_failure_scenarios",
        description:
          "Return documented failure scenarios, broken nodes, and minimal repair actions for a topic.",
        method: "GET",
        url: `${cleanBase}/api/blog/mcp/failures?topic={topic}`,
      },
      {
        name: "export_project_rules",
        description:
          "Compile an article ontology into a drop-in .mdc engineering constraint rule file.",
        method: "GET",
        url: `${cleanBase}/api/blog/mcp/rules?slug={slug}`,
      },
    ],
  };
}

function loadAllOntologiesInNode() {
  return listOntologySlugsInNode()
    .map((s) => loadOntologyBySlugInNode(s))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));
}

export function getConceptBoundariesMcp(conceptQuery: string) {
  const q = conceptQuery.trim().toLowerCase();
  const matchedConcepts = BLOG_CONCEPTS.filter(
    (c) =>
      c.slug.toLowerCase().includes(q) ||
      c.term.toLowerCase().includes(q) ||
      c.aliases.some((a) => a.toLowerCase().includes(q))
  );
  const ontologies = loadAllOntologiesInNode().filter((ont) => {
    if (ont.slug.toLowerCase().includes(q) || ont.thesis.toLowerCase().includes(q)) {
      return true;
    }
    return ont.entities.some(
      (e) =>
        e.canonicalConceptId?.toLowerCase().includes(q) ||
        e.label.toLowerCase().includes(q)
    );
  });

  return {
    ok: true,
    query: conceptQuery,
    concepts: matchedConcepts.map((c) => ({
      slug: c.slug,
      term: c.term,
      summary: c.summary,
      boundary: c.boundary,
    })),
    ontologyBoundaries: ontologies.map((ont) => ({
      slug: ont.slug,
      thesis: ont.thesis,
      premises: ont.boundaries?.premises ?? [],
      stopsWorkingWhen: ont.boundaries?.stopsWorkingWhen ?? [],
    })),
  };
}

export function getFailureScenariosMcp(topicQuery: string) {
  const q = topicQuery.trim().toLowerCase();
  const ontologies = loadAllOntologiesInNode().filter((ont) => {
    if (!q) return true;
    return (
      ont.slug.toLowerCase().includes(q) ||
      ont.thesis.toLowerCase().includes(q) ||
      ont.entities.some((e) => e.label.toLowerCase().includes(q))
    );
  });

  return {
    ok: true,
    topic: topicQuery,
    scenarios: ontologies.flatMap((ont) =>
      ont.scenarios
        .filter((s) => s.brokenEntityIds.length > 0)
        .map((s) => ({
          slug: ont.slug,
          scenarioId: s.id,
          title: s.title,
          description: s.description,
          brokenEntityIds: s.brokenEntityIds,
          contrastExplanation: s.contrastExplanation,
          repairActions: s.repairActions ?? [],
        }))
    ),
  };
}

export function exportOntologyMdcRulesMcp(slug: string) {
  const ont = loadOntologyBySlugInNode(slug.trim());
  if (!ont) return null;
  return {
    ok: true,
    slug: ont.slug,
    filename: `${ont.slug}.mdc`,
    content: compileOntologyToMdcRule(ont),
  };
}

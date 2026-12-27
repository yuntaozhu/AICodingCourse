import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_CONCEPTS } from "../src/data/blogConcepts.ts";
import { BLOG_PACKS } from "../src/data/blogPacks.ts";
import { BLOG_POSTS } from "../src/data/blogPosts.ts";
import { auditBlogSeoAndGeo, autoEnrichPostSeoAndGeo } from "../src/data/blogSeoAndImport.ts";
import {
  detectCrossPostOntologyConflicts,
  lintOntologyGraph,
} from "../src/data/ontology/compiler.ts";
import { listOntologySlugsInNode, loadOntologyBySlugInNode } from "../src/data/ontology/nodeLoader.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

function main() {
  const published = BLOG_POSTS.filter((p) => p.status === "published").map((p) =>
    autoEnrichPostSeoAndGeo(p)
  );
  const validSlugs = new Set(BLOG_POSTS.map((p) => p.slug));
  const validConcepts = new Set(BLOG_CONCEPTS.map((c) => c.slug));
  const validConceptTerms = new Set(
    BLOG_CONCEPTS.flatMap((c) => [c.term.toLowerCase(), ...c.aliases.map((a) => a.toLowerCase())])
  );

  const errors = [];

  for (const post of published) {
    const audit = auditBlogSeoAndGeo(post);
    if (!audit.readyForPublish) {
      const failed = audit.checks.filter((c) => !c.passed).map((c) => c.label);
      errors.push(`[SEO/GEO] ${post.slug}: score=${audit.score}/${audit.maxScore}, failed=${failed.join("; ")}`);
    }

    const body = post.bodyMarkdown || "";
    const hasVisual =
      Boolean(post.coverImageUrl) ||
      body.includes("```mermaid") ||
      body.includes("```explorable-") ||
      body.includes("```depth-lens") ||
      body.includes("/assets/blog/") ||
      body.includes("<svg");
    if (!hasVisual) {
      errors.push(`[VISUAL] ${post.slug}: 缺少 Mermaid / SVG / 可探索交互结构`);
    }

    // 检查本地引用资产文件是否真实存在
    const assetMatches = body.matchAll(/(\/assets\/(?:blog|docs)\/[^\s)"']+)/g);
    for (const m of assetMatches) {
      const rel = m[1].replace(/^\/+/, "");
      if (!fs.existsSync(path.join(ROOT, "public", rel))) {
        errors.push(`[ASSET_404] ${post.slug}: 缺失静态资源 public/${rel}`);
      }
    }
    for (const ev of post.evidenceChain || []) {
      if (ev.url?.startsWith("/assets/")) {
        const rel = ev.url.replace(/^\/+/, "");
        if (!fs.existsSync(path.join(ROOT, "public", rel))) {
          errors.push(`[EVIDENCE_404] ${post.slug}: 证据链文件缺失 public/${rel}`);
        }
      }
    }

    // 检查显式 wikilinks 数组断链
    for (const link of post.wikilinks || []) {
      const target = link.trim();
      const hit =
        validSlugs.has(target) ||
        validConcepts.has(target.toLowerCase()) ||
        validConceptTerms.has(target.toLowerCase());
      if (!hit) {
        // 允许历史别名做模糊提示，但记录为警告
        console.warn(`[WARN:wikilink] ${post.slug} -> [[${target}]] 未精确匹配 slug 或概念词库`);
      }
    }
  }

  for (const pack of BLOG_PACKS) {
    for (const linked of pack.linkedPostSlugs) {
      if (!validSlugs.has(linked)) {
        errors.push(`[PACK_LINK] ${pack.slug}: linkedPostSlugs 包含未知文章 ${linked}`);
      }
    }
  }

  // 检查本体模型（含跨文章权威概念冲突检测）
  const loadedOntologies = [];
  for (const ontSlug of listOntologySlugsInNode()) {
    try {
      const ont = loadOntologyBySlugInNode(ontSlug);
      if (ont) {
        loadedOntologies.push(ont);
        const issues = lintOntologyGraph(ont);
        for (const issue of issues) {
          console.warn(`[WARN:ontology] ${ontSlug} (${issue.code}): ${issue.message}`);
        }
      }
    } catch (err) {
      errors.push(`[ONTOLOGY_SCHEMA] ${ontSlug}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  for (const conflict of detectCrossPostOntologyConflicts(loadedOntologies)) {
    console.warn(`[WARN:ontology-conflict] ${conflict.message}`);
  }

  // 运行中文风格脚本检查 0 ERROR
  execFileSync(
    "python",
    [
      ".agent/skills/zh-writing-polish/scripts/lint_zh_style.py",
      "src/data/blogPosts.ts",
      "src/data/blogSeedFromResource",
    ],
    { cwd: ROOT, stdio: "inherit" }
  );

  if (errors.length > 0) {
    console.error("\n[check-blog-quality] FAILED:\n" + errors.join("\n"));
    process.exit(1);
  }
  console.log(`\n[check-blog-quality] PASSED (${published.length} published posts verified)`);
}

main();

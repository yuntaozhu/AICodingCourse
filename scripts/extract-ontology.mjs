import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import { stringify as stringifyYaml, parse as parseYaml } from "yaml";
import { getBlogPostBySlug } from "../src/data/blogPosts.ts";
import { lintOntologyGraph } from "../src/data/ontology/compiler.ts";
import { KnowledgeOntologySchema } from "../src/data/ontology/schema.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.join(ROOT, "src", "data", "ontology", "posts");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--slug" && argv[i + 1]) {
      args.slug = argv[++i];
    } else if (argv[i] === "--force") {
      args.force = true;
    }
  }
  return args;
}

function buildOfflineSkeleton(post) {
  const takeaways = (post.geoKeyTakeaways || []).slice(0, 3);
  const entities = [
    {
      id: "q_main",
      type: "question",
      label: post.title.slice(0, 14),
      summary: (post.subtitle || post.summary).slice(0, 80),
      epistemicStatus: "fact",
      layer: 0,
    },
    {
      id: "c_thesis",
      type: "claim",
      label: "核心工程结论",
      summary: (post.geoDirectAnswer || post.summary).slice(0, 80),
      epistemicStatus: "verified_experience",
      layer: 0,
    },
    ...takeaways.map((t, idx) => ({
      id: `m_point_${idx + 1}`,
      type: "mechanism",
      label: `要点 ${idx + 1}`,
      summary: t.slice(0, 80),
      epistemicStatus: "verified_experience",
      layer: idx === 0 ? 0 : 1,
    })),
  ];

  const relations = [
    { from: "q_main", to: "c_thesis", predicate: "causes", label: "引出核心结论" },
    ...takeaways.map((_, idx) => ({
      from: `m_point_${idx + 1}`,
      to: "c_thesis",
      predicate: "supports",
      label: "支撑",
    })),
  ];

  return {
    version: "1.0",
    slug: post.slug,
    thesis: post.geoDirectAnswer || post.summary,
    entities,
    relations,
    scenarios: [
      {
        id: "baseline",
        title: "标准工程路径",
        description: post.geoDirectAnswer || post.summary,
        highlightEntityIds: ["c_thesis", "m_point_1"],
        brokenEntityIds: [],
      },
    ],
    scrollytelling: takeaways.map((t, idx) => ({
      id: `step_${idx + 1}`,
      stepTitle: `关键要点 0${idx + 1}`,
      assertion: t.slice(0, 80),
      focusEntityIds: [`m_point_${idx + 1}`, "c_thesis"],
      lens: "dag",
    })),
  };
}

async function extractWithGemini(post) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `请把下面这篇技术专栏文章抽取出一个严格合法的 JSON（不要输出 Markdown 代码块标记以外的文字），并严格遵守「反黑话与禁假数」原则：
1. 你的读者是一线工程师或非技术学习者，严禁使用“净效用”“非线性拐点”“机制实体”“认知迷雾”“推演矩阵”等自造黑话，所有 label 与 summary 必须说人话。
2. 严禁为了凑图表编造任何百分比、评分（如 82分/95分）或虚构数学函数。若原文未明确给出真实基准测试数据，不要编造 metrics；若原文未给出连续公式，parameterSpec 必须提供 3 档离散后果 tiers（label, value, worksFor, cost, risk, action, isRecommended），不写连续函数。

字段要求：
- version: "2.0"
- slug: "${post.slug}"
- articleArchetype: 从 "engineering" | "frontier_research" | "philosophy" | "enterprise_strategy" | "comparison" | "postmortem" | "playbook" 中选最匹配的一项
- thesis: 一句话核心命题
- boundaries: { premises: ["成立前提1", ...], stopsWorkingWhen: ["失效边界1（结论在哪里停止适用）", ...] }
- entities: 6-10 个实体，每个包含 { id, type ("question"|"claim"|"evidence"|"mechanism"|"parameter"|"constraint"), label (<=15字), summary (<=36字，直白说明作用), epistemicStatus ("fact"|"verified_experience"|"hypothesis"), layer (0|1|2) }；若有真实基准数据再加 metrics [{ label, value, unit }] + metricsSource + takeaway (<=25字白话结论)
- relations: { from, to, predicate ("causes"|"constrains"|"supports"|"opposes"|"trades_off"|"depends_on"), label }，确保每个 claim 至少有一条 supports/causes 入边，无未声明环路
- scenarios: 2 个对照场景（推荐基线 vs 反面踩坑），包含 { id, title, description, highlightEntityIds, brokenEntityIds, expectedBrokenId, contrastExplanation, repairActions }
- scrollytelling: 3-4 个滚动叙事步骤 { id, stepTitle, assertion (<=80字), focusEntityIds, lens ("dag"|"evidence") }

文章标题：${post.title}
核心摘要：${post.geoDirectAnswer || post.summary}
正文节选：
${(post.bodyMarkdown || "").slice(0, 6000)}`;

  const res = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });
  const text = (res.text || "").trim();
  if (!text) return null;
  return JSON.parse(text);
}

async function main() {
  const { slug, force } = parseArgs(process.argv.slice(2));
  if (!slug) {
    console.error("用法: npm run ontology:extract -- --slug <post-slug> [--force]");
    process.exit(1);
  }

  const post = getBlogPostBySlug(slug, true);
  if (!post) {
    console.error(`未找到文章 slug: ${slug}`);
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const outPath = path.join(OUTPUT_DIR, `${slug}.ontology.yaml`);
  if (fs.existsSync(outPath) && !force) {
    console.error(`文件已存在: ${outPath}（如需覆盖请追加 --force）`);
    process.exit(1);
  }

  let rawObj = null;
  try {
    rawObj = await extractWithGemini(post);
    if (rawObj) {
      console.log(`[ontology:extract] 已使用 Gemini 抽取本体: ${slug}`);
    }
  } catch (err) {
    console.warn(`[ontology:extract] Gemini 抽取失败，回退至离线骨架: ${err instanceof Error ? err.message : String(err)}`);
  }

  if (!rawObj) {
    rawObj = buildOfflineSkeleton(post);
    console.log(`[ontology:extract] 未配置 GEMINI_API_KEY，已生成离线本体骨架: ${slug}`);
  }

  const validated = KnowledgeOntologySchema.parse(rawObj);
  const issues = lintOntologyGraph(validated);
  const yamlText = stringifyYaml(validated);
  KnowledgeOntologySchema.parse(parseYaml(yamlText));

  fs.writeFileSync(outPath, yamlText, "utf8");
  console.log(`[ontology:extract] 已写入 ${outPath}`);

  if (issues.length > 0) {
    console.warn(`[ontology:extract] Linter 发现 ${issues.length} 条待审校项:`);
    for (const issue of issues) {
      console.warn(`  - (${issue.code}) ${issue.message}`);
    }
  } else {
    console.log("[ontology:extract] Linter 检查 0 告警！");
  }
}

main();

export interface BlogPackFilePayload {
  path: string;
  target: string;
  type: "registry:file";
  content: string;
}

export interface BlogPackRecord {
  slug: string;
  title: string;
  version: string;
  summary: string;
  hosts: string[];
  linkedPostSlugs: string[];
  nonGoals: string[];
  fixtureCheck: {
    passed: number;
    total: number;
    summary: string;
  };
  /** 若对应仓库 .agent/skills/<skillDirName>，构建脚本自动打包该目录 */
  skillDirName?: string;
  /** 不在 .agent/skills/ 下的轻量规则/校验包直接内联透明源码 */
  inlineFiles?: BlogPackFilePayload[];
}

/** 一文一包：绑定到专栏文章的可挂载透明经验包 */
export const BLOG_PACKS: BlogPackRecord[] = [
  {
    slug: "blog-authoring-workflow",
    title: "专栏写作、知识库归档与 SVG 图解 Skill",
    version: "1.0.0",
    summary:
      "固化「检索下载一手资料 → 本地 Markdown/HTML 归档 → 第一人称写作 → SVG 概念图解 → 四道自动门禁」的完整写作工作流。",
    hosts: ["Antigravity", "Claude Code", "Codex", "Cursor"],
    linkedPostSlugs: [
      "build-ai-agents-like-google-20-steps",
      "enterprise-rag-ingestion-hybrid-retrieval",
      "ai-agent-execution-platform-architecture",
    ],
    nonGoals: [
      "不用于一键批量生成营销软文或自动无审稿发布",
      "不保留 Medium 等二次搬运站点来源标记",
    ],
    fixtureCheck: {
      passed: 4,
      total: 4,
      summary: "已通过 lint_zh_style、auditBlogSeoAndGeo、SVG 安全白名单与构建检查",
    },
    skillDirName: "blog-authoring-workflow",
  },
  {
    slug: "zh-writing-polish",
    title: "中文工程表达净化与风格校验 Skill",
    version: "1.0.0",
    summary:
      "自动检测并清理文档、界面文案与注释中的互联网黑话、短视频感叹词与翻译腔，保留专业术语与数字约束。",
    hosts: ["Antigravity", "Claude Code", "Codex", "Cursor"],
    linkedPostSlugs: [
      "why-ai-coding-stalls-at-70-percent",
      "coding-everything-control-plane-for-non-tech",
    ],
    nonGoals: [
      "绝不修改代码标识符、API 字段名、命令行指令或报错原码",
      "豁免严格学科语境中的标准术语（如闭环控制、迭代算法）",
    ],
    fixtureCheck: {
      passed: 20,
      total: 20,
      summary: "20 篇专栏 seed 文件扫描 0 ERROR(s)",
    },
    skillDirName: "zh-writing-polish",
  },
  {
    slug: "rag-acl-prefilter-pack",
    title: "企业级 RAG 权限前置过滤与 RRF 契约包",
    version: "1.0.0",
    summary:
      "提供 ACL Pre-filter 检索过滤契约、RRF 倒数排名融合纯函数与引用映射校验清单，防止后置过滤泄露与引用编造。",
    hosts: ["TypeScript", "Qdrant", "PostgreSQL", "MCP"],
    linkedPostSlugs: [
      "enterprise-rag-ingestion-hybrid-retrieval",
      "geo-private-kb-acl-tombstone-qa",
      "legal-rag-that-can-say-i-dont-know",
    ],
    nonGoals: [
      "不替代上游身份认证（SSO/JWT）与对象存储权限控制",
      "不单独解决源系统尚未同步删除的延迟问题（需配合 Tombstone 级联清理）",
    ],
    fixtureCheck: {
      passed: 6,
      total: 6,
      summary: "ACL 越权拦截、RRF 秩融合与伪造引用剥离 6/6 基线通过",
    },
    inlineFiles: [
      {
        path: "rag-acl-prefilter/SKILL.md",
        target: ".agent/skills/rag-acl-prefilter/SKILL.md",
        type: "registry:file",
        content: `---
name: rag-acl-prefilter-pack
description: Enforce pre-filtering ACL constraints across dense and BM25 branches, fuse candidates with RRF, and validate grounded citations.
---

# RAG ACL Pre-filter & RRF 契约

1. 检索前编译 \`tenant_id + acl_groups + classification\` 过滤条件，下推至向量与 BM25 每个分支。
2. 禁止在融合重排后再剔除无权文档。
3. 使用 \`score = sum(1 / (60 + rank))\` 融合异构召回排名。
4. 交付前校验每个 \`[S#]\` 标注均存在于本次检索映射表，不存在则剥离或拒答。
`,
      },
      {
        path: "rag-acl-prefilter/rrf.ts",
        target: "src/lib/rag/rrf.ts",
        type: "registry:file",
        content: `export interface RankedHit {
  chunkId: string;
  rank: number; // 1-based
}

/** 倒数排名融合（RRF），无需校准异构得分量纲 */
export function reciprocalRankFusion(
  branches: RankedHit[][],
  k = 60
): Array<{ chunkId: string; score: number }> {
  const scores = new Map<string, number>();
  for (const list of branches) {
    for (const item of list) {
      const prev = scores.get(item.chunkId) ?? 0;
      scores.set(item.chunkId, prev + 1 / (k + item.rank));
    }
  }
  return Array.from(scores.entries())
    .map(([chunkId, score]) => ({ chunkId, score }))
    .sort((a, b) => b.score - a.score);
}
`,
      },
    ],
  },
];

export function getPacksForPost(postSlug: string): BlogPackRecord[] {
  return BLOG_PACKS.filter((pack) => pack.linkedPostSlugs.includes(postSlug));
}

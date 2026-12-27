import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Compass, Copy, ShieldAlert } from "lucide-react";
import { loadOntologyBySlug } from "@/data/ontology/loader";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import type { BlogPostRecord } from "@/data/blogPosts";

interface BlogReadingPathComposerProps {
  posts: BlogPostRecord[];
  onOpenPost: (slug: string) => void;
}

type GoalKey = "coding_agent" | "enterprise_rag" | "second_brain" | "tool_selection";

interface GoalConfig {
  label: string;
  orderedSlugs: string[];
  summary: string;
}

const GOAL_CONFIGS: Record<GoalKey, GoalConfig> = {
  coding_agent: {
    label: "落地生产级 Coding Agent",
    summary: "先立边界与门禁防 70% 失控，再搭执行平台与记忆系统。",
    orderedSlugs: [
      "why-ai-coding-stalls-at-70-percent",
      "15-ai-agents-software-engineers-should-build",
      "ai-agent-execution-platform-architecture",
      "ai-agent-memory-production-architecture",
    ],
  },
  enterprise_rag: {
    label: "搭建企业级 RAG 知识库",
    summary: "先堵权限前置过滤与时效失效漏洞，再调混合检索与小模型阅读脚手架。",
    orderedSlugs: [
      "enterprise-rag-ingestion-hybrid-retrieval",
      "tiny-4b-big-harness-deep-research",
      "ai-agent-memory-production-architecture",
    ],
  },
  second_brain: {
    label: "搭建个人第二大脑",
    summary: "15 分钟立起 Markdown + Git 事实底座，再接入规则与防退化记忆。",
    orderedSlugs: [
      "second-brain-markdown-git-china-course",
      "why-ai-coding-stalls-at-70-percent",
      "ai-agent-memory-production-architecture",
    ],
  },
  tool_selection: {
    label: "团队工具选型与避坑",
    summary: "先卡死代码不出域与预算约束，再按任务组合编辑器与 CLI Agent。",
    orderedSlugs: [
      "16-ai-coding-tools-workflows-2027",
      "why-ai-coding-stalls-at-70-percent",
      "15-ai-agents-software-engineers-should-build",
    ],
  },
};

const TEAM_SIZES = ["1–3 人小团队", "4–10 人研发组", "10+ 人多团队"];

/**
 * 按项目目标确定性拼装阅读路线（v3.0）：不依赖大模型临场编造，
 * 严格按预设工程依赖顺序与本体边界拼装 3–4 篇专属启动手账。
 */
export default function BlogReadingPathComposer({
  posts,
  onOpenPost,
}: BlogReadingPathComposerProps) {
  const [goal, setGoal] = useState<GoalKey>("coding_agent");
  const [teamSize, setTeamSize] = useState<string>(TEAM_SIZES[0]);
  const [ontologies, setOntologies] = useState<Record<string, KnowledgeOntology>>({});
  const [copied, setCopied] = useState(false);

  const cfg = GOAL_CONFIGS[goal];
  const postMap = useMemo(() => new Map(posts.map((p) => [p.slug, p])), [posts]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      cfg.orderedSlugs.map(async (slug) => {
        const ont = await loadOntologyBySlug(slug);
        return [slug, ont] as const;
      })
    ).then((pairs) => {
      if (cancelled) return;
      const next: Record<string, KnowledgeOntology> = {};
      for (const [slug, ont] of pairs) {
        if (ont) next[slug] = ont;
      }
      setOntologies(next);
    });
    return () => {
      cancelled = true;
    };
  }, [cfg.orderedSlugs]);

  const pathItems = useMemo(
    () =>
      cfg.orderedSlugs
        .map((slug, idx) => {
          const post = postMap.get(slug);
          const ont = ontologies[slug];
          if (!post) return null;
          return {
            step: idx + 1,
            slug,
            title: post.title,
            thesis: ont?.thesis || post.geoDirectAnswer || post.summary,
            firstBoundary: ont?.boundaries?.stopsWorkingWhen?.[0] || null,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [cfg.orderedSlugs, postMap, ontologies]
  );

  const handleCopyPlaybook = async () => {
    const md = [
      `# 专属项目启动阅读手账：${cfg.label}`,
      `- 团队规模：${teamSize}`,
      `- 核心路线：${cfg.summary}`,
      "",
      ...pathItems.map(
        (item) =>
          `## 第 ${item.step} 步：${item.title}\n- 核心结论：${item.thesis}${
            item.firstBoundary ? `\n- 首要避坑边界：${item.firstBoundary}` : ""
          }\n`
      ),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  if (pathItems.length === 0) return null;

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Compass className="h-5 w-5 text-sky-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              按项目目标拼装阅读路线（确定性本体编排）
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {cfg.summary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyPlaybook()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>已复制启动手账</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>复制专属启动手账</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(GOAL_CONFIGS) as GoalKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setGoal(k)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                goal === k
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
              }`}
            >
              {GOAL_CONFIGS[k].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1">
          {TEAM_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setTeamSize(size)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                teamSize === size
                  ? "bg-sky-700 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {pathItems.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => onOpenPost(item.slug)}
            className="text-left rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 hover:border-sky-400 hover:bg-white transition-all flex flex-col justify-between gap-2 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between text-[10px] font-mono text-sky-700 font-semibold mb-1">
                <span>STEP 0{item.step}</span>
                <ArrowRight className="h-3 w-3" />
              </div>
              <div className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                {item.title}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                {item.thesis}
              </p>
            </div>
            {item.firstBoundary && (
              <div className="rounded-lg bg-amber-50/80 border border-amber-200/70 px-2 py-1 text-[10px] text-amber-900 flex items-start gap-1">
                <ShieldAlert className="h-3 w-3 shrink-0 mt-0.5 text-amber-600" />
                <span className="line-clamp-2">{item.firstBoundary}</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}

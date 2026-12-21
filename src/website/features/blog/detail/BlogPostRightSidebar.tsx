import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { matchConceptsForPost } from "@/data/blogConcepts";
import { AUTHOR_PROFILE_CONFIG } from "@/data/blogAuthorAndFeatured";
import type { BlogPostRecord } from "@/data/blogPosts";
import type { BlogSeoAuditReport } from "@/data/blogSeoAndImport";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";
import ProvenanceDrawer from "@/website/features/blog/trust/ProvenanceDrawer";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface BlogPostRightSidebarProps {
  post: BlogPostRecord;
  seoAudit: BlogSeoAuditReport | null;
  isObsidian?: boolean;
  onStartCustomProject?: (prefill?: ProjectIntakePrefillPayload) => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onRelatedModuleClick?: (moduleId: string) => void;
}

export default function BlogPostRightSidebar({
  post,
  seoAudit,
  isObsidian = false,
  onStartCustomProject,
  onNavigatePage,
  onEnterWorkspace,
  onRelatedModuleClick,
}: BlogPostRightSidebarProps) {
  const { openModuleOrBilling, openInquiry } = useModuleAccessGate();
  const [activeConceptSlug, setActiveConceptSlug] = useState<string | null>(null);
  const [seoExpanded, setSeoExpanded] = useState(false);

  const matchedConcepts = matchConceptsForPost(
    `${post.title}\n${post.summary}\n${post.tags.join(" ")}\n${post.bodyMarkdown.slice(0, 2500)}`,
    3
  );

  const enterModule = (moduleId: string, trackRelated = false) => {
    if (trackRelated) onRelatedModuleClick?.(moduleId);
    openModuleOrBilling(moduleId, (id) => onEnterWorkspace(id), {
      alsoOpenInquiry: true,
    });
  };

  const cardClass = isObsidian
    ? "rounded-xl border border-white/12 bg-[#0B0D14] text-slate-200 shadow-sm"
    : "rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm";

  return (
    <aside className="w-full space-y-3.5 lg:sticky lg:top-28 lg:max-w-[228px] lg:justify-self-end">
      {/* 主讲人卡片 */}
      <div className={`${cardClass} p-4`}>
        <div className={`text-[11px] font-mono font-semibold uppercase tracking-wider ${isObsidian ? "text-[#bef264]" : "text-sky-700"}`}>
          主讲人专栏
        </div>
        <div className={`mt-1.5 text-sm font-bold leading-snug ${isObsidian ? "text-white" : "text-slate-900"}`}>
          {AUTHOR_PROFILE_CONFIG.displayName}
        </div>
        <div className={`mt-0.5 text-[11px] font-medium ${isObsidian ? "text-slate-400" : "text-slate-500"}`}>
          {AUTHOR_PROFILE_CONFIG.roleTitle}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {["AI 知识库", "企业 AI / GEO 咨询", "数学建模"].map((badge) => (
            <span
              key={badge}
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                isObsidian
                  ? "border-white/15 bg-white/[0.06] text-sky-300"
                  : "border-sky-200 bg-sky-50 text-sky-800"
              }`}
            >
              {badge}
            </span>
          ))}
        </div>
        <p className={`mt-2 text-[11px] leading-relaxed ${isObsidian ? "text-slate-300" : "text-slate-600"}`}>
          {AUTHOR_PROFILE_CONFIG.tagline}
        </p>
      </div>

      {/* 新增：本文核心概念（按需展开释义与边界） */}
      {matchedConcepts.length > 0 && (
        <div className={`${cardClass} p-3.5`}>
          <div className="flex items-center justify-between gap-2">
            <span className={`flex items-center gap-1.5 text-xs font-semibold ${isObsidian ? "text-white" : "text-slate-900"}`}>
              <BookOpen className={`h-3.5 w-3.5 ${isObsidian ? "text-[#bef264]" : "text-sky-700"}`} />
              本文核心概念
            </span>
            <button
              type="button"
              onClick={() => onNavigatePage("concepts")}
              className="text-[10px] font-medium text-sky-700 hover:underline cursor-pointer"
            >
              词库 →
            </button>
          </div>
          <div className="mt-2 space-y-1.5">
            {matchedConcepts.map((c) => {
              const isOpen = activeConceptSlug === c.slug;
              return (
                <div
                  key={c.slug}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => setActiveConceptSlug(isOpen ? null : c.slug)}
                    className="flex w-full items-center justify-between gap-1 text-left text-[11px] font-semibold text-slate-800 hover:text-sky-700 cursor-pointer"
                  >
                    <span className="truncate">{c.term}</span>
                    {isOpen ? (
                      <ChevronUp className="h-3 w-3 shrink-0 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="mt-1.5 space-y-1.5 border-t border-slate-200/80 pt-1.5 text-[11px] leading-relaxed text-slate-600">
                      <p>
                        <span className="font-semibold text-emerald-800">支持依据：</span>
                        {c.summary}
                      </p>
                      <p className="text-[10px] text-amber-800">
                        <span className="font-semibold">反方边界：</span>
                        {c.boundary}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 新增：Git 演化谱系抽屉 */}
      <ProvenanceDrawer slug={post.slug} changelog={post.changelog} />

      {/* 弱化后的紧凑实操入口 */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
            相关实操
          </span>
          <button
            type="button"
            onClick={() => enterModule("m1")}
            className="text-[11px] font-medium text-emerald-700 hover:underline cursor-pointer"
          >
            试学 M1 →
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onStartCustomProject
              ? onStartCustomProject({
                  projectGoal: `参考《${post.title}》的方法，我想做一个：`,
                  expectedOutcome: post.geoDirectAnswer || "",
                  sourceArticleSlug: post.slug,
                  sourceArticleTitle: post.title,
                  suggestedModuleIds: post.relatedModuleIds,
                })
              : onNavigatePage("home")
          }
          className="mt-2.5 flex w-full items-center justify-between gap-2 rounded-lg bg-sky-700 px-2.5 py-1.5 text-left text-[11px] font-semibold text-white hover:bg-sky-800 cursor-pointer"
        >
          <span>用本文思路做项目</span>
          <span className="shrink-0">→</span>
        </button>

        <div className="mt-2 flex flex-wrap gap-1">
          {post.relatedModuleIds.map((modId) => (
            <button
              key={modId}
              type="button"
              onClick={() => enterModule(modId, true)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:border-sky-400 hover:text-sky-800 cursor-pointer"
            >
              {modId.toUpperCase()}
            </button>
          ))}
          {post.relatedCaseIds.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-800 cursor-pointer"
            >
              案例库
            </button>
          )}
          <button
            type="button"
            onClick={() => openInquiry()}
            className="rounded-md border border-amber-200 bg-amber-50/70 px-2 py-0.5 text-[10px] font-medium text-amber-900 hover:border-amber-300 cursor-pointer"
          >
            咨询内训
          </button>
        </div>
      </div>

      {/* 真实付费课目录剧透 + 诚实微文案 */}
      <div className={`${cardClass} p-3.5 space-y-2.5`}>
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-semibold ${isObsidian ? "text-white" : "text-slate-900"}`}>系统课完整目录</span>
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-mono ${isObsidian ? "bg-[#bef264]/15 text-[#bef264]" : "bg-emerald-50 text-emerald-800"}`}>
            腾讯会议直播带练
          </span>
        </div>
        <ul className={`space-y-1 text-[11px] ${isObsidian ? "text-slate-300" : "text-slate-700"}`}>
          <li>· M1–M3：控制面与规格边界</li>
          <li>· M4–M7：Karpathy 三层知识库</li>
          <li>· M8–M11：数理建模与全栈交付</li>
          <li>· M12–M14：GEO 合规与工程验收</li>
        </ul>
        <p className={`text-[10px] leading-relaxed ${isObsidian ? "text-slate-400" : "text-slate-500"}`}>
          目录与直播安排真实透明；解锁后可进入全部沙盒与腾讯会议直播带练。
        </p>
        <button
          type="button"
          onClick={() => onNavigatePage("courses")}
          className={`w-full rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
            isObsidian
              ? "border-white/15 bg-white/[0.06] text-[#bef264] hover:bg-white/[0.12]"
              : "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100"
          }`}
        >
          查看完整课程与定价 →
        </button>
      </div>

      {/* 弱化后的极简 SEO / GEO 状态条 */}
      {seoAudit && (
        <div className="px-1 text-[10px] text-slate-400">
          <button
            type="button"
            onClick={() => setSeoExpanded((v) => !v)}
            className="flex w-full items-center justify-between gap-1 font-mono hover:text-slate-600 cursor-pointer"
          >
            <span>
              SEO/GEO {seoAudit.passedCount}/{seoAudit.totalCount} · /llms.txt · RSS
            </span>
            <span>{seoExpanded ? "收起" : "详情"}</span>
          </button>
          {seoExpanded && (
            <p className="mt-1 leading-relaxed text-slate-500">
              已输出 OG / Twitter / BlogPosting
              {post.faqItems?.length ? " / FAQ" : ""}
              {post.videoEmbed ? " / Video" : ""} JSON-LD，并提供 .md 纯文本与 RSS 订阅。
            </p>
          )}
        </div>
      )}
    </aside>
  );
}

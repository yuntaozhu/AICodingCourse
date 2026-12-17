import { ExternalLink, Sparkles } from "lucide-react";
import { AUTHOR_PROFILE_CONFIG, type BlogPostRecord } from "@/data/blogPosts";
import type { BlogSeoAuditReport } from "@/data/blogSeoAndImport";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface BlogPostRightSidebarProps {
  post: BlogPostRecord;
  seoAudit: BlogSeoAuditReport | null;
  onStartCustomProject?: (prefill?: ProjectIntakePrefillPayload) => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onRelatedModuleClick?: (moduleId: string) => void;
}

export default function BlogPostRightSidebar({
  post,
  seoAudit,
  onStartCustomProject,
  onNavigatePage,
  onEnterWorkspace,
  onRelatedModuleClick,
}: BlogPostRightSidebarProps) {
  const { openModuleOrBilling, openInquiry } = useModuleAccessGate();
  const enterModule = (moduleId: string, trackRelated = false) => {
    if (trackRelated) onRelatedModuleClick?.(moduleId);
    openModuleOrBilling(moduleId, (id) => onEnterWorkspace(id), {
      alsoOpenInquiry: true,
    });
  };

  return (
    <aside className="w-full space-y-4 lg:sticky lg:top-28 lg:max-w-[220px] lg:justify-self-end">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-700">
          主讲人专栏
        </div>
        <div className="mt-1.5 text-sm font-bold leading-snug text-slate-900">
          {AUTHOR_PROFILE_CONFIG.displayName}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
          {AUTHOR_PROFILE_CONFIG.tagline}
        </p>

        {post.socialLinks?.github && (
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
            <div className="text-xs font-semibold text-slate-800">配套规范仓库</div>
            <a
              href={post.socialLinks.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 hover:border-sky-400"
            >
              <span>GitHub 课程仓库</span>
              <ExternalLink className="h-3.5 w-3.5 text-sky-700" />
            </a>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start gap-1.5 text-xs font-semibold leading-snug text-slate-900">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          继续实操
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
          先体验 M1，或提交项目获取路线梳理。
        </p>
        <div className="mt-3 space-y-1.5">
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
            className="flex w-full items-center justify-between gap-2 rounded-lg bg-sky-700 px-2.5 py-2 text-left text-[11px] font-semibold leading-snug text-white hover:bg-sky-800 cursor-pointer"
          >
            <span>用本文思路做项目</span>
            <span className="shrink-0">→</span>
          </button>
          <button
            type="button"
            onClick={() => enterModule("m1")}
            className="flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-emerald-800 hover:bg-emerald-100 cursor-pointer"
          >
            <span>免费体验 M1 沙盘</span>
            <span className="shrink-0">→</span>
          </button>
          {post.relatedModuleIds.map((modId) => (
            <button
              key={modId}
              type="button"
              onClick={() => enterModule(modId, true)}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-slate-700 hover:border-sky-400 hover:text-slate-950 cursor-pointer"
            >
              <span>模块 {modId.toUpperCase()}</span>
              <span className="shrink-0 text-sky-700">→</span>
            </button>
          ))}
          {post.relatedCaseIds.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigatePage("cases")}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-slate-700 hover:border-emerald-400 hover:text-slate-950 cursor-pointer"
            >
              <span>案例与模块体系</span>
              <span className="shrink-0 text-emerald-700">→</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openInquiry()}
            className="flex w-full items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-amber-900 hover:border-amber-300 cursor-pointer"
          >
            <span>咨询内训 / 权益</span>
            <span className="shrink-0">→</span>
          </button>
        </div>
      </div>

      {seoAudit && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs shadow-sm">
          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
            Structured SEO / GEO
          </div>
          <div className="mt-1.5 text-[13px] font-semibold text-slate-900 tabular-nums">
            校验通过 {seoAudit.passedCount}/{seoAudit.totalCount}
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-600">
            已输出 OG / Twitter / BlogPosting
            {post.faqItems?.length ? " / FAQ" : ""}
            {post.videoEmbed ? " / Video" : ""} JSON-LD，并开放 /llms.txt 与 Feed。
          </p>
        </div>
      )}
    </aside>
  );
}

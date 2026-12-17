import { ArrowRight, BookOpen } from "lucide-react";
import type { BlogPostRecord } from "@/data/blogPosts";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";

interface BlogFeaturedLeadCardProps {
  featuredPost: BlogPostRecord;
  onOpenBlogPost: (slug: string, preview?: boolean) => void;
  onEnterWorkspace: (moduleId?: string) => void;
}

/** Featured lead monograph split card with editorial summary plate for BlogHubPage. */
export default function BlogFeaturedLeadCard({
  featuredPost,
  onOpenBlogPost,
  onEnterWorkspace,
}: BlogFeaturedLeadCardProps) {
  const { openModuleOrBilling } = useModuleAccessGate();
  const enterModule = (moduleId: string) =>
    openModuleOrBilling(moduleId, (id) => onEnterWorkspace(id), {
      alsoOpenInquiry: true,
    });

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-500 tabular-nums">
              <span className="text-sky-700 font-semibold">主讲人精选置顶</span>
              {featuredPost.series && (
                <>
                  <span>·</span>
                  <span className="text-slate-800 font-medium">{featuredPost.series}</span>
                </>
              )}
              <span>·</span>
              <span>{featuredPost.version}</span>
              <span>·</span>
              <span>更新于 {featuredPost.updatedAt}</span>
              <span>·</span>
              <span>{featuredPost.readingMinutes} 分钟</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono">
              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600">
                {featuredPost.editorialKind === "curated_til"
                  ? "工程笔记"
                  : featuredPost.editorialKind === "evergreen_synthesis"
                    ? "常青专题"
                    : "一手实证"}
              </span>
              <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-800">
                {featuredPost.maturityStage === "seedling"
                  ? "seedling · 萌芽"
                  : featuredPost.maturityStage === "growing"
                    ? "growing · 生长"
                    : "evergreen · 常青"}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold leading-snug text-slate-900 sm:text-[26px]">
              <button
                type="button"
                onClick={() =>
                  onOpenBlogPost(featuredPost.slug, featuredPost.status !== "published")
                }
                className="text-left hover:text-sky-700 transition-colors cursor-pointer"
              >
                {featuredPost.title}
              </button>
            </h2>
            <p className="mt-2 text-sm text-slate-600">{featuredPost.subtitle}</p>

            {featuredPost.geoDirectAnswer && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                  核心结论速览 · Direct Answer
                </div>
                <p className="mt-1.5 text-sm leading-[1.7] text-slate-800">
                  {featuredPost.geoDirectAnswer}
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onOpenBlogPost(featuredPost.slug, featuredPost.status !== "published")
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap cursor-pointer"
              >
                阅读全文与双向笔记
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {featuredPost.relatedModuleIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => enterModule(featuredPost.relatedModuleIds[0])}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-white whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                  直达模块 {featuredPost.relatedModuleIds.map((m) => m.toUpperCase()).join("/")}
                </button>
              )}
            </div>
            <div className="text-xs font-mono text-slate-500">
              {featuredPost.tags.slice(0, 4).join(" · ")}
            </div>
          </div>
        </div>

        {/* Editorial Architectural Summary Plate */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-slate-50 p-6 lg:border-l lg:border-t-0">
          {featuredPost.coverImageUrl || featuredPost.videoEmbed?.coverImageUrl ? (
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <img
                src={featuredPost.coverImageUrl || featuredPost.videoEmbed?.coverImageUrl}
                alt={featuredPost.title}
                className="h-52 w-full object-cover"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-700">
                Key Engineering Takeaways
              </div>
              <ul className="mt-3 space-y-2.5">
                {(featuredPost.geoKeyTakeaways || []).slice(0, 3).map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[13px] leading-[1.6] text-slate-700"
                  >
                    <span className="mt-0.5 font-mono text-sky-700 font-semibold tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-200 pt-4 text-center font-mono text-[11px] tabular-nums">
            <div className="rounded-lg border border-slate-200 bg-white py-2">
              <div className="text-slate-500">FAQ 问答</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {featuredPost.faqItems?.length || 0} 组
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white py-2">
              <div className="text-slate-500">概念链接</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {featuredPost.wikilinks?.length || 0} 条
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white py-2">
              <div className="text-slate-500">关联案例</div>
              <div className="mt-0.5 font-semibold text-emerald-700">
                {featuredPost.relatedCaseIds.length} 项
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

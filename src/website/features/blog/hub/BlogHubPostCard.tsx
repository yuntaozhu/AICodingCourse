import {
  ArrowRight,
  BookOpen,
  Edit3,
  FileText,
  HelpCircle,
  PlayCircle,
  Trash2,
} from "lucide-react";
import type { BlogContentType, BlogPostRecord } from "@/data/blogPosts";
import { getPacksForPost } from "@/data/blogPacks";
import { auditBlogSeoAndGeo } from "@/data/blogSeoAndImport";
import { listOntologySlugsInBrowser } from "@/data/ontology/loader";
import { useModuleAccessGate } from "@/lib/useModuleAccessGate";

const ONTOLOGY_SLUG_SET = new Set(listOntologySlugsInBrowser());

const CONTENT_TYPE_LABELS: Record<BlogContentType, string> = {
  article: "图文专栏",
  video: "视频讲解",
  qa: "专题答疑",
};

function renderTypeIcon(contentType: BlogContentType) {
  if (contentType === "video") return <PlayCircle className="h-3.5 w-3.5 text-sky-700" />;
  if (contentType === "qa") return <HelpCircle className="h-3.5 w-3.5 text-emerald-700" />;
  return <FileText className="h-3.5 w-3.5 text-sky-700" />;
}

interface BlogHubPostCardProps {
  post: BlogPostRecord;
  isStaff: boolean;
  isLocalPreview: boolean;
  onOpenBlogPost: (slug: string, preview?: boolean) => void;
  onEditPost: (post: BlogPostRecord) => void;
  onDeletePost: (post: BlogPostRecord) => void;
  onEnterWorkspace: (moduleId?: string) => void;
  onPromoteToEvergreen?: (post: BlogPostRecord) => void;
}

export default function BlogHubPostCard({
  post,
  isStaff,
  isLocalPreview,
  onOpenBlogPost,
  onEditPost,
  onDeletePost,
  onEnterWorkspace,
  onPromoteToEvergreen,
}: BlogHubPostCardProps) {
  const seoAudit = isStaff || isLocalPreview ? auditBlogSeoAndGeo(post) : null;
  const { openModuleOrBilling } = useModuleAccessGate();
  const enterModule = (moduleId: string) =>
    openModuleOrBilling(moduleId, (id) => onEnterWorkspace(id), {
      alsoOpenInquiry: true,
    });

  const kindLabel =
    post.editorialKind === "curated_til"
      ? "工程笔记"
      : post.editorialKind === "evergreen_synthesis"
        ? "常青专题"
        : "一手实证";
  const maturity = post.maturityStage || "evergreen";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors hover:border-sky-300">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-sky-700 font-semibold">
            {renderTypeIcon(post.contentType)}
            {CONTENT_TYPE_LABELS[post.contentType]}
            {post.series ? ` · ${post.series}` : ""}
          </span>
          <span>
            {post.version} · {post.updatedAt} · {post.readingMinutes} 分钟
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-mono">
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600">
            {kindLabel}
          </span>
          <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-800">
            {maturity === "seedling"
              ? "seedling · 萌芽"
              : maturity === "growing"
                ? "growing · 生长"
                : "evergreen · 常青"}
          </span>
          {getPacksForPost(post.slug).length > 0 && (
            <span className="rounded border border-sky-200 bg-sky-50 px-1.5 py-0.5 text-sky-800">
              可挂载经验包
            </span>
          )}
          {ONTOLOGY_SLUG_SET.has(post.slug) && (
            <span className="rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 font-semibold text-indigo-800">
              交互本体 · 图谱推演
            </span>
          )}
          <span className="rounded border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-violet-800">
            共享知识 · 可导出 .md
          </span>
        </div>

        {(post.status !== "published" || isLocalPreview) && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono">
            {post.status !== "published" && (
              <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-800">
                {post.status === "draft" ? "内部草稿（未公开）" : "预览态"}
              </span>
            )}
            {isLocalPreview && (
              <span className="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 text-sky-800">
                本地浏览器导入预览
              </span>
            )}
          </div>
        )}

        <h2 className="mt-3 text-xl font-bold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
            className="text-left hover:text-sky-700 transition-colors cursor-pointer"
          >
            {post.title}
          </button>
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{post.subtitle}</p>

        {post.videoEmbed?.coverImageUrl && (
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <img
              src={post.videoEmbed.coverImageUrl}
              alt={post.videoEmbed.coverCaption}
              className="h-44 w-full object-cover"
            />
            <div className="flex items-center justify-between border-t border-slate-200 px-3 py-2 text-[11px] text-slate-700">
              <span className="truncate">{post.videoEmbed.platformLabel}</span>
              <span className="font-mono text-sky-700 font-semibold tabular-nums">
                {post.videoEmbed.duration}
              </span>
            </div>
          </div>
        )}

        <p className="mt-3 text-[14px] leading-[1.7] text-slate-700">
          {post.geoDirectAnswer || post.summary}
        </p>

        {/* 双列锚点微目录 */}
        {(() => {
          const anchors =
            post.microAnchors && post.microAnchors.length > 0
              ? post.microAnchors.slice(0, 4)
              : post.bodyMarkdown
                  .split("\n")
                  .filter((line) => line.startsWith("## "))
                  .slice(0, 4)
                  .map((line, idx) => ({
                    label: line.replace(/^##\s+/, "").replace(/[`*]/g, "").slice(0, 22),
                    status: (idx === 0 ? "verified" : "emerging") as "verified" | "emerging",
                  }));

          if (anchors.length === 0) return null;
          return (
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <div className="mb-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>结构微目录</span>
                <span>点击直达正文</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {anchors.map((anchor, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
                    className="flex items-center gap-2 rounded-lg border border-slate-200/70 bg-white px-2.5 py-1.5 text-left text-[11px] text-slate-700 hover:border-sky-300 hover:text-sky-700 transition-colors cursor-pointer"
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        anchor.status === "verified" ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                      title={anchor.status === "verified" ? "已验证" : "新出现"}
                    />
                    <span className="truncate">{anchor.label}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      <div className="mt-6 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>关键词：{post.tags.slice(0, 4).join(" · ")}</span>
          {seoAudit && (
            <span className="font-mono text-[11px] text-emerald-700 font-semibold tabular-nums">
              SEO/GEO {seoAudit.passedCount}/{seoAudit.totalCount}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenBlogPost(post.slug, post.status !== "published")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap cursor-pointer"
            >
              阅读全文与保存笔记
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {(isStaff || isLocalPreview) && (
              <button
                type="button"
                onClick={() => onEditPost(post)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 hover:border-sky-400 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" />
                编辑/SEO
              </button>
            )}

            {isStaff &&
              post.editorialKind === "curated_til" &&
              onPromoteToEvergreen && (
                <button
                  type="button"
                  onClick={() => onPromoteToEvergreen(post)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-xs text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  升格常青专题
                </button>
              )}

            {(isLocalPreview || (isStaff && post.sourceOrigin !== "seed")) && (
              <button
                type="button"
                onClick={() => onDeletePost(post)}
                aria-label={`删除 ${post.title}`}
                className="inline-flex items-center rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {post.relatedModuleIds.length > 0 && (
            <button
              type="button"
              onClick={() => enterModule(post.relatedModuleIds[0])}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-sky-700 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
              关联 {post.relatedModuleIds.map((m) => m.toUpperCase()).join("/")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

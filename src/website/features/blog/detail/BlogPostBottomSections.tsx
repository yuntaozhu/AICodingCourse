import { BookmarkPlus, Compass, Link2 } from "lucide-react";
import type { BlogPostRecord } from "@/data/blogPosts";
import type { ProjectIntakePrefillPayload } from "@/data/projectCustomStore";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";
import BlogEvidenceChain from "@/website/features/blog/trust/BlogEvidenceChain";

interface BacklinkEntry {
  slug: string;
  title: string;
  updatedAt: string;
  reasons: string[];
}

interface BlogPostBottomSectionsProps {
  post: BlogPostRecord;
  backlinks: BacklinkEntry[];
  adjacentPosts: {
    prev: BlogPostRecord | null;
    next: BlogPostRecord | null;
  };
  savingToVault: boolean;
  onOpenPostBySlug: (slug: string) => void;
  onSaveToVault: () => void;
  onStartCustomProject?: (prefill: ProjectIntakePrefillPayload) => void;
  onNavigatePage: (page: WebsitePageRoute) => void;
}

/** Backlinks network, prev/next series navigation, and bottom save/project conversion CTA. */
export default function BlogPostBottomSections({
  post,
  backlinks,
  adjacentPosts,
  savingToVault,
  onOpenPostBySlug,
  onSaveToVault,
  onStartCustomProject,
  onNavigatePage,
}: BlogPostBottomSectionsProps) {
  return (
    <>
      {/* Digital Garden Backlinks Network */}
      {backlinks.length > 0 && (
        <section
          id="backlinks-network"
          className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
              <Link2 className="h-4 w-4 text-emerald-700" />
              数字花园 · 双向链接与延伸阅读（{backlinks.length}）
            </h2>
            <span className="font-mono text-[11px] text-slate-500">
              [[Wikilink]] &amp; 课程关联图谱
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {backlinks.map((link) => (
              <button
                key={link.slug}
                type="button"
                onClick={() => onOpenPostBySlug(link.slug)}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-sky-400 cursor-pointer"
              >
                <div className="font-semibold text-sm leading-snug text-slate-900">
                  {link.title}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span className="text-emerald-700">{link.reasons.join(" · ")}</span>
                  <span className="tabular-nums">{link.updatedAt}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Previous / Next Series Article Navigation */}
      {(adjacentPosts.prev || adjacentPosts.next) && (
        <nav
          aria-label="上一篇与下一篇专栏阅读"
          className="mt-8 grid gap-3 sm:grid-cols-2"
        >
          {adjacentPosts.prev ? (
            <button
              type="button"
              onClick={() => onOpenPostBySlug(adjacentPosts.prev!.slug)}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-sky-400 hover:bg-white cursor-pointer"
            >
              <div className="text-[11px] font-mono text-slate-500">← 上一篇</div>
              <div className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">
                {adjacentPosts.prev.title}
              </div>
            </button>
          ) : (
            <div />
          )}
          {adjacentPosts.next && (
            <button
              type="button"
              onClick={() => onOpenPostBySlug(adjacentPosts.next!.slug)}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-right transition-colors hover:border-sky-400 hover:bg-white cursor-pointer"
            >
              <div className="text-[11px] font-mono text-slate-500">下一篇 →</div>
              <div className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">
                {adjacentPosts.next.title}
              </div>
            </button>
          )}
        </nav>
      )}

      <BlogEvidenceChain items={post.evidenceChain} />

      {/* Bottom Save & Project Conversion CTA */}
      <section className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900">把这篇方法用到你自己的项目上</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
              你可以先保存到「我的知识库」（锁存原文 {post.version} 只读快照）。也可以直接提交你想做的项目，让系统与主讲人帮你梳理所需课程模块。
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:w-[220px] sm:shrink-0">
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
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              <Compass className="h-4 w-4 shrink-0" />
              用本文思路做项目
            </button>
            <button
              type="button"
              onClick={onSaveToVault}
              disabled={savingToVault}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              <BookmarkPlus className="h-4 w-4 shrink-0" />
              保存到我的知识库
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

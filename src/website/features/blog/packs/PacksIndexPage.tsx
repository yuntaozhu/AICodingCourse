import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, ExternalLink, Package } from "lucide-react";
import { BLOG_PACKS } from "@/data/blogPacks";
import { getPublishedBlogSummaries } from "@/data/blogLoader";
import { trackBlogEvent } from "@/website/features/blog/blogEventsClient";
import { useWebsiteActions } from "@/website/shell/websiteActionsCore";

interface PacksIndexPageProps {
  packSlug?: string;
}

/** 透明经验包注册表专栏页（/packs 与 /packs/:slug） */
export default function PacksIndexPage({ packSlug }: PacksIndexPageProps) {
  const { navigatePage, openBlogPost } = useWebsiteActions();
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const published = getPublishedBlogSummaries();
  const active = packSlug ? BLOG_PACKS.find((p) => p.slug === packSlug) : null;
  const list = active ? [active] : BLOG_PACKS;

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = active
      ? `${active.title} · 可挂载经验包`
      : "可挂载经验包注册表 · CodingEverything";
  }, [active]);

  const handleCopyInstall = async (slug: string) => {
    if (typeof window === "undefined") return;
    const cmd = `npx shadcn@latest add ${window.location.origin}/r/${slug}.json`;
    try {
      await navigator.clipboard.writeText(cmd);
      trackBlogEvent({ slug: `pack:${slug}`, eventType: "pack_mount", utmSource: "packs_index" });
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2000);
    } catch {
      /* ignore clipboard denial */
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (active ? navigatePage("packs") : navigatePage("blog"))}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {active ? "查看全部经验包" : "返回专栏首页"}
        </button>
        <span className="font-mono text-xs text-slate-500">
          agentskills.io · shadcn Registry
        </span>
      </div>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {active ? active.title : "可挂载经验包注册表"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        每份经验包都附带适用边界（Non-goals）、静态源码与确定性验收检查，可直接复制到本地 Agent 环境使用。
      </p>

      <div className="mt-8 space-y-5">
        {list.map((pack) => {
          const linkedPosts = pack.linkedPostSlugs
            .map((slug) => published.find((p) => p.slug === slug))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));

          return (
            <section
              key={pack.slug}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Package className="h-4 w-4 text-sky-700" />
                  {pack.title}
                </h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                  v{pack.version} · {pack.fixtureCheck.passed}/{pack.fixtureCheck.total} 通过
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{pack.summary}</p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-700">兼容宿主：</span>
                {pack.hosts.map((host) => (
                  <span
                    key={host}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono"
                  >
                    {host}
                  </span>
                ))}
              </div>

              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
                <div className="font-semibold">适用边界（Non-goals）：</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {pack.nonGoals.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {pack.fixtureCheck.summary}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyInstall(pack.slug)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedSlug === pack.slug ? "已复制命令" : "复制安装命令"}
                  </button>
                  <a
                    href={`/r/${encodeURIComponent(pack.slug)}.json`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 font-medium text-sky-800 hover:bg-sky-100"
                  >
                    查看 Registry JSON
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {linkedPosts.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="text-xs font-semibold text-slate-700">配套专栏文章</div>
                  <ul className="mt-2 space-y-1.5">
                    {linkedPosts.map((post) => (
                      <li key={post.slug}>
                        <button
                          type="button"
                          onClick={() => openBlogPost(post.slug)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline cursor-pointer text-left"
                        >
                          <span>{post.title}</span>
                          <ArrowRight className="h-3 w-3 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Check, Code2, Copy, PackageCheck, ShieldAlert } from "lucide-react";
import { getPacksForPost, type BlogPackRecord } from "@/data/blogPacks";
import { trackBlogEvent } from "@/website/features/blog/blogEventsClient";

interface RegistryFileItem {
  path: string;
  target: string;
  content: string;
}

interface MountBarProps {
  postSlug: string;
}

/** 一文一包挂载条：一键复制安装命令、体检徽章、失效边界与透明源码直览 */
export default function MountBar({ postSlug }: MountBarProps) {
  const packs = getPacksForPost(postSlug);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"none" | "nongoals" | "source">("none");
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [loadedFiles, setLoadedFiles] = useState<Record<string, RegistryFileItem[]>>({});
  const [activeFileIdx, setActiveFileIdx] = useState(0);

  const pack: BlogPackRecord | undefined = packs[selectedIdx] || packs[0];

  useEffect(() => {
    if (!pack || activeTab !== "source" || loadedFiles[pack.slug]) return;
    let cancelled = false;
    fetch(`/r/${encodeURIComponent(pack.slug)}.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.files)) {
          setLoadedFiles((prev) => ({ ...prev, [pack.slug]: data.files }));
          setActiveFileIdx(0);
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [pack, activeTab, loadedFiles]);

  if (!pack) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const installCmd = `npx shadcn@latest add ${origin}/r/${pack.slug}.json`;

  const handleCopyCmd = async () => {
    await navigator.clipboard?.writeText(installCmd).catch(() => null);
    trackBlogEvent({ slug: postSlug, eventType: "pack_mount", utmSource: `pack:${pack.slug}` });
    setCopiedSlug(pack.slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const files = loadedFiles[pack.slug] || [];
  const currentFile = files[activeFileIdx];

  return (
    <section
      aria-label="本文配套经验包"
      className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
            <PackageCheck className="h-4 w-4 text-emerald-700" />
            可挂载经验包：{pack.title}
          </span>
          <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 border border-emerald-200">
            v{pack.version}
          </span>
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] text-emerald-800">
            Fixtures {pack.fixtureCheck.passed}/{pack.fixtureCheck.total} 通过
          </span>
        </div>

        {packs.length > 1 && (
          <div className="flex items-center gap-1">
            {packs.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setActiveFileIdx(0);
                }}
                className={`rounded px-2 py-0.5 text-[10px] font-mono cursor-pointer ${
                  idx === selectedIdx
                    ? "bg-emerald-700 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-emerald-400"
                }`}
              >
                {p.slug}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-1.5 leading-relaxed text-slate-700">{pack.summary}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="flex-1 min-w-[220px] truncate rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-800">
          {installCmd}
        </code>
        <button
          type="button"
          onClick={handleCopyCmd}
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
        >
          {copiedSlug === pack.slug ? (
            <>
              <Check className="h-3.5 w-3.5" />
              已复制命令
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              复制安装命令
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab((t) => (t === "source" ? "none" : "source"))}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
            activeTab === "source"
              ? "border-sky-500 bg-sky-50 text-sky-900"
              : "border-slate-200 bg-white text-slate-700 hover:border-sky-400"
          }`}
        >
          <Code2 className="h-3.5 w-3.5 text-sky-700" />
          源码直览
        </button>
        <button
          type="button"
          onClick={() => setActiveTab((t) => (t === "nongoals" ? "none" : "nongoals"))}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
            activeTab === "nongoals"
              ? "border-amber-500 bg-amber-50 text-amber-900"
              : "border-slate-200 bg-white text-slate-700 hover:border-amber-400"
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
          失效边界
        </button>
      </div>

      {activeTab === "nongoals" && (
        <div className="mt-3 rounded-lg border border-amber-200 bg-white p-3 text-slate-700">
          <div className="font-semibold text-amber-900">适用边界与 Non-goals</div>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px]">
            {pack.nonGoals.map((ng, i) => (
              <li key={i}>{ng}</li>
            ))}
          </ul>
          <div className="mt-2 text-[10px] text-slate-500">
            兼容宿主：{pack.hosts.join(" · ")} | 注册表端点：/r/{pack.slug}.json
          </div>
        </div>
      )}

      {activeTab === "source" && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
          {files.length === 0 ? (
            <div className="text-slate-500">正在加载注册表源码…</div>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
                {files.map((f, idx) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setActiveFileIdx(idx)}
                    className={`rounded px-2 py-0.5 font-mono text-[10px] cursor-pointer ${
                      idx === activeFileIdx
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {f.path}
                  </button>
                ))}
              </div>
              {currentFile && (
                <div className="mt-2">
                  <div className="mb-1 font-mono text-[10px] text-slate-500">
                    安装目标：{currentFile.target}
                  </div>
                  <pre className="max-h-64 overflow-auto rounded border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                    <code>{currentFile.content}</code>
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

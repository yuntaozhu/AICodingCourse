import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileCode2,
  FileUp,
  Globe,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { BlogContentType, BlogPostRecord, BlogPostStatus } from "@/data/blogPosts";
import {
  auditBlogSeoAndGeo,
  autoEnrichPostSeoAndGeo,
  exportBlogPostAsMarkdownWithFrontmatter,
  MARKDOWN_FRONTMATTER_STARTER,
  parseImportedBlogBundle,
  slugifyBlogText,
  upsertLocalPreviewBlogPost,
} from "@/data/blogSeoAndImport";
import {
  batchImportBlogFilesApi,
  importBlogFromUrlApi,
  optimizeBlogSeoGeoApi,
  upsertBlogPostApi,
} from "@/lib/apiClient";

interface BlogImportStudioModalProps {
  open: boolean;
  isStaff: boolean;
  initialPost?: BlogPostRecord | null;
  onClose: () => void;
  onImportedOrSaved: (posts: BlogPostRecord[], openSlug?: string) => void;
}

type StudioTab = "file" | "url" | "editor";

function createBlankDraft(): BlogPostRecord {
  const today = new Date().toISOString().slice(0, 10);
  return autoEnrichPostSeoAndGeo({
    slug: `draft-${Date.now().toString(36)}`,
    title: "",
    subtitle: "",
    summary: "",
    contentType: "article",
    status: "published",
    version: "v1.0",
    publishedAt: today,
    updatedAt: today,
    readingMinutes: 5,
    series: "AI Coding 工程边界系列",
    changelog: [`v1.0 (${today})：新建并完成 SEO/GEO 结构化体检。`],
    tags: ["AI Coding", "工程实践"],
    relatedModuleIds: ["m1"],
    relatedCaseIds: [],
    seoTitle: "",
    seoDescription: "",
    seoKeywords: [],
    geoDirectAnswer: "",
    geoKeyTakeaways: [],
    faqItems: [],
    wikilinks: [],
    sourceOrigin: "manual",
    bodyMarkdown: "",
  });
}

export default function BlogImportStudioModal({
  open,
  isStaff,
  initialPost,
  onClose,
  onImportedOrSaved,
}: BlogImportStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>(initialPost ? "editor" : "file");
  const [draft, setDraft] = useState<BlogPostRecord>(() => initialPost || createBlankDraft());
  const [defaultBatchStatus, setDefaultBatchStatus] = useState<BlogPostStatus>("published");
  const [stagedFiles, setStagedFiles] = useState<
    Array<{ filename: string; content: string; parsed: BlogPostRecord[] }>
  >([]);
  const [urlInput, setUrlInput] = useState("");
  const [urlSeries, setUrlSeries] = useState("外部精选技术拆解");
  const [urlStatus, setUrlStatus] = useState<BlogPostStatus>("draft");

  const [busy, setBusy] = useState(false);
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setStatusNotice(null);
    if (initialPost) {
      setDraft(initialPost);
      setActiveTab("editor");
    } else {
      setDraft(createBlankDraft());
      setActiveTab("file");
    }
  }, [open, initialPost]);

  const liveAudit = useMemo(() => auditBlogSeoAndGeo(draft), [draft]);

  if (!open) return null;

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setStatusNotice(null);
    const parsedBatch: Array<{ filename: string; content: string; parsed: BlogPostRecord[] }> = [];
    for (const file of Array.from(fileList).slice(0, 12)) {
      try {
        const content = await file.text();
        const parsed = parseImportedBlogBundle(file.name, content, defaultBatchStatus);
        parsedBatch.push({ filename: file.name, content, parsed });
      } catch (err) {
        setStatusNotice({
          ok: false,
          text: `文件 ${file.name} 解析失败：${err instanceof Error ? err.message : "格式无效"}`,
        });
      }
    }
    if (parsedBatch.length > 0) {
      setStagedFiles((prev) => [...prev, ...parsedBatch]);
      const firstParsed = parsedBatch[0]?.parsed[0];
      if (firstParsed) setDraft(firstParsed);
    }
  };

  const handleDownloadStarterTemplate = () => {
    const blob = new Blob([MARKDOWN_FRONTMATTER_STARTER], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "column-article-starter.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCurrentDraftMarkdown = () => {
    const md = exportBlogPostAsMarkdownWithFrontmatter({
      ...draft,
      slug: draft.slug.trim() || slugifyBlogText(draft.title || "column-post"),
    });
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draft.slug.trim() || "column-post"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCommitBatchImport = async () => {
    const allParsed = stagedFiles.flatMap((f) => f.parsed);
    if (allParsed.length === 0) return;
    setBusy(true);
    setStatusNotice(null);

    if (isStaff) {
      try {
        const res = await batchImportBlogFilesApi({
          files: stagedFiles.map((f) => ({ filename: f.filename, content: f.content })),
          defaultStatus: defaultBatchStatus,
        });
        setStatusNotice({
          ok: true,
          text: `已成功导入 ${res.importedCount} 篇文章并持久化至云端专栏数据库。`,
        });
        onImportedOrSaved(res.posts, res.posts[0]?.slug);
      } catch (err) {
        setStatusNotice({
          ok: false,
          text: err instanceof Error ? err.message : "批量导入失败。",
        });
      } finally {
        setBusy(false);
      }
      return;
    }

    // Non-staff preview import in browser storage
    const savedLocal: BlogPostRecord[] = [];
    for (const post of allParsed) {
      upsertLocalPreviewBlogPost({ ...post, status: "published" });
      savedLocal.push({ ...post, status: "published" });
    }
    setStatusNotice({
      ok: true,
      text: `已在当前浏览器本地导入 ${savedLocal.length} 篇文章供预览与排版验收（主讲人登录后可同步至全站数据库）。`,
    });
    setBusy(false);
    onImportedOrSaved(savedLocal, savedLocal[0]?.slug);
  };

  const handleImportFromUrl = async () => {
    if (!urlInput.trim()) return;
    setBusy(true);
    setStatusNotice(null);
    if (!isStaff) {
      setStatusNotice({
        ok: false,
        text: "外链网页实时抓取仅对已登录的主讲人/助教开放；你可以先切换到「文件导入」或「Markdown 编辑」进行本地预览。",
      });
      setBusy(false);
      return;
    }

    try {
      const res = await importBlogFromUrlApi({
        url: urlInput.trim(),
        status: urlStatus,
        series: urlSeries.trim() || undefined,
        persist: true,
      });
      setDraft(res.post);
      setActiveTab("editor");
      setStatusNotice({
        ok: true,
        text: res.fetchedLive
          ? "已从目标网页抓取正文并转为结构化 Markdown，同时生成 SEO/GEO 摘要，可在下方继续微调后发布。"
          : "已登记外部 URL 占位草稿（目标站点未返回可读 HTML），可直接在下方粘贴正文后发布。",
      });
      onImportedOrSaved([res.post]);
    } catch (err) {
      setStatusNotice({
        ok: false,
        text: err instanceof Error ? err.message : "URL 抓取转换失败。",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAutoEnrichSeoGeo = async () => {
    if (!draft.title.trim() && !draft.bodyMarkdown.trim()) {
      setStatusNotice({ ok: false, text: "请先填写文章标题或粘贴 Markdown 正文。" });
      return;
    }
    setBusy(true);
    setStatusNotice(null);

    const parsedFallback =
      draft.bodyMarkdown.trim().startsWith("---")
        ? parseImportedBlogBundle("pasted.md", draft.bodyMarkdown, draft.status)[0]
        : draft;

    if (isStaff) {
      try {
        const res = await optimizeBlogSeoGeoApi({
          title: parsedFallback.title || draft.title || "技术专栏文章",
          subtitle: parsedFallback.subtitle || draft.subtitle,
          summary: parsedFallback.summary || draft.summary,
          bodyMarkdown: parsedFallback.bodyMarkdown || draft.bodyMarkdown,
          tags: parsedFallback.tags.length > 0 ? parsedFallback.tags : draft.tags,
          relatedModuleIds: draft.relatedModuleIds,
          relatedCaseIds: draft.relatedCaseIds,
          slug: draft.slug,
          version: draft.version,
        });
        setDraft(res.post);
        setStatusNotice({
          ok: true,
          text: `${res.notice}${res.usedAiModel ? "（已启用大模型辅助提炼）" : ""}`,
        });
        setBusy(false);
        return;
      } catch {
        // Fallback to deterministic local enrichment
      }
    }

    const enriched = autoEnrichPostSeoAndGeo({
      ...parsedFallback,
      title: draft.title || parsedFallback.title || "技术专栏文章",
      slug: draft.slug || slugifyBlogText(draft.title || "post"),
    });
    setDraft(enriched);
    setStatusNotice({
      ok: true,
      text: "已完成本地确定性 SEO Meta、GEO 直答摘要与 FAQ 结构化提取。",
    });
    setBusy(false);
  };

  const handleSaveEditorPost = async () => {
    if (!draft.title.trim() || draft.bodyMarkdown.trim().length < 10) {
      setStatusNotice({ ok: false, text: "请至少填写标题和不少于 10 个字的正文 Markdown。" });
      return;
    }
    setBusy(true);
    setStatusNotice(null);

    const prepared = autoEnrichPostSeoAndGeo({
      ...draft,
      slug: draft.slug.trim() || slugifyBlogText(draft.title),
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    if (isStaff) {
      try {
        const res = await upsertBlogPostApi(prepared);
        setDraft(res.post);
        setStatusNotice({
          ok: true,
          text: `专栏文章《${res.post.title}》已保存到数据库（状态：${res.post.status}）。`,
        });
        onImportedOrSaved([res.post], res.post.slug);
      } catch (err) {
        setStatusNotice({
          ok: false,
          text: err instanceof Error ? err.message : "保存专栏文章失败。",
        });
      } finally {
        setBusy(false);
      }
      return;
    }

    const localSaved = { ...prepared, status: "published" as const };
    upsertLocalPreviewBlogPost(localSaved);
    setDraft(localSaved);
    setStatusNotice({
      ok: true,
      text: "已保存到当前浏览器本地预览专栏，可直接打开阅读全文、查看双向链接与 JSON-LD 结构化输出。",
    });
    setBusy(false);
    onImportedOrSaved([localSaved], localSaved.slug);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="专栏文章导入与 SEO/GEO 优化工作台"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#070a12] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0b0f19] px-6 py-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#00d2ff]">
              Blog Importer · SEO &amp; GEO Studio
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-white">
              专栏文章导入与 GEO / SEO 结构化工作台
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="border border-white/[0.1] bg-[#05070e] px-2.5 py-1 text-[11px] font-mono text-slate-300">
              {isStaff ? "主讲人云端发布模式" : "访客本地预览导入模式"}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭窗口"
              className="rounded-md border border-white/[0.1] p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#090d16] px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "file", label: "1. 批量导入 .md / .mdx / .json", icon: FileUp },
                { id: "url", label: "2. 外部 URL 一键抓取转换", icon: Globe },
                { id: "editor", label: "3. Markdown 编辑 & SEO/GEO 体检", icon: FileCode2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeTab === tab.id
                      ? "border-[#00d2ff] bg-[#00d2ff]/12 text-[#00d2ff]"
                      : "border-white/[0.08] bg-[#0b0f19] text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleDownloadStarterTemplate}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#00d2ff] whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            下载标准 Markdown 模板
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {statusNotice && (
            <div
              className={`flex items-start gap-2 rounded-md border px-4 py-3 text-xs ${
                statusNotice.ok
                  ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                  : "border-amber-400/40 bg-amber-500/10 text-amber-200"
              }`}
            >
              {statusNotice.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              )}
              <span className="leading-relaxed">{statusNotice.text}</span>
            </div>
          )}

          {activeTab === "file" && (
            <div className="space-y-5">
              <div className="rounded-lg border border-dashed border-white/20 bg-[#0b0f19] p-8 text-center">
                <FileUp className="mx-auto h-7 w-7 text-[#00d2ff]" />
                <p className="mt-3 text-sm font-semibold text-white">
                  选择或拖入本地 Markdown (.md / .mdx) 或专栏导出包 (.json)
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  支持自动解析 YAML Frontmatter（title、series、tags、relatedModuleIds、geoDirectAnswer、faq），未填写的 SEO/GEO 字段会自动生成建议值。
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#00d2ff] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300">
                    <Plus className="h-4 w-4" />
                    选择文件（支持多选）
                    <input
                      type="file"
                      multiple
                      accept=".md,.mdx,.markdown,.json,text/markdown,application/json"
                      className="hidden"
                      onChange={(e) => void handleFilesSelected(e.target.files)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sample = parseImportedBlogBundle(
                        "agent-workflow-dod-gate-guide.md",
                        MARKDOWN_FRONTMATTER_STARTER,
                        defaultBatchStatus
                      );
                      setStagedFiles((prev) => [
                        ...prev,
                        {
                          filename: "agent-workflow-dod-gate-guide.md",
                          content: MARKDOWN_FRONTMATTER_STARTER,
                          parsed: sample,
                        },
                      ]);
                      if (sample[0]) setDraft(sample[0]);
                    }}
                    className="rounded-md border border-white/15 bg-[#05070e] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-white/30 cursor-pointer"
                  >
                    载入 1 篇示例文章试导入
                  </button>
                </div>
              </div>

              {stagedFiles.length > 0 && (
                <div className="space-y-3 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm font-bold text-white">
                      待导入队列（{stagedFiles.reduce((s, f) => s + f.parsed.length, 0)} 篇）
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400">默认发布状态：</span>
                      <select
                        value={defaultBatchStatus}
                        onChange={(e) => setDefaultBatchStatus(e.target.value as BlogPostStatus)}
                        className="rounded border border-white/15 bg-[#05070e] px-2.5 py-1 text-white"
                      >
                        <option value="published">直接公开发布 (published)</option>
                        <option value="draft">保存为草稿 (draft)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {stagedFiles.map((file, idx) =>
                      file.parsed.map((post, pIdx) => {
                        const audit = auditBlogSeoAndGeo(post);
                        return (
                          <div
                            key={`${idx}-${pIdx}-${post.slug}`}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-white/[0.08] bg-[#05070e] px-4 py-3 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-white truncate">{post.title}</div>
                              <div className="mt-1 font-mono text-[11px] text-slate-400">
                                /{post.slug} · {post.tags.slice(0, 3).join(" / ")} · SEO/GEO 体检{" "}
                                <span className="text-emerald-300 tabular-nums">
                                  {audit.passedCount}/{audit.totalCount}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setDraft(post);
                                  setActiveTab("editor");
                                }}
                                className="rounded border border-white/15 px-2.5 py-1 text-slate-200 hover:border-[#00d2ff]/50 cursor-pointer"
                              >
                                编辑优化
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setStagedFiles((prev) => prev.filter((_, fIdx) => fIdx !== idx))
                                }
                                aria-label="移除该文件"
                                className="rounded border border-white/10 p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleCommitBatchImport()}
                      className="inline-flex items-center gap-2 rounded-md bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {busy ? "正在导入..." : "确认导入并生成 SEO/GEO 索引"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "url" && (
            <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-6">
              <div>
                <h3 className="text-sm font-bold text-white">外部公开技术文章 URL 一键采集与转换</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  输入公开可访问的博客、文档或 Raw Markdown 链接。服务端已配置 SSRF 防护（严格拒绝 localhost、内网与云元数据 IP），自动剥离导航/脚本并将正文转为标准 Markdown 与 GEO 结构化摘要。
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">目标公开网页 URL</label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.org/posts/agent-boundaries"
                    className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#00d2ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">归属专栏系列</label>
                  <input
                    type="text"
                    value={urlSeries}
                    onChange={(e) => setUrlSeries(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">导入后初始状态</label>
                  <select
                    value={urlStatus}
                    onChange={(e) => setUrlStatus(e.target.value as BlogPostStatus)}
                    className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                  >
                    <option value="draft">保存为草稿并进入编辑器审核</option>
                    <option value="published">转换后直接公开发布</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={busy || !urlInput.trim()}
                  onClick={() => void handleImportFromUrl()}
                  className="inline-flex items-center gap-2 rounded-md bg-[#00d2ff] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
                >
                  <Globe className="h-4 w-4" />
                  {busy ? "正在抓取与转换..." : "安全抓取并转为专栏文章"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "editor" && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
              {/* Left: Article + GEO Editor */}
              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300">文章标题 *</label>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          title: e.target.value,
                          slug:
                            prev.slug.startsWith("draft-") || !prev.slug
                              ? slugifyBlogText(e.target.value)
                              : prev.slug,
                        }))
                      }
                      placeholder="例如：为什么 Agent 工作流需要硬性 DoD 门禁"
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-sm text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">URL Slug</label>
                    <input
                      type="text"
                      value={draft.slug}
                      onChange={(e) => setDraft((prev) => ({ ...prev, slug: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 font-mono text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">专栏系列</label>
                    <input
                      type="text"
                      value={draft.series || ""}
                      onChange={(e) => setDraft((prev) => ({ ...prev, series: e.target.value }))}
                      placeholder="例如：AI Coding 工程边界系列"
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">内容类型</label>
                    <select
                      value={draft.contentType}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          contentType: e.target.value as BlogContentType,
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="article">图文专栏 (article)</option>
                      <option value="video">视频讲解 (video)</option>
                      <option value="qa">专题答疑 (qa)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">发布状态</label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          status: e.target.value as BlogPostStatus,
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="published">公开发布 (published)</option>
                      <option value="draft">内部草稿 (draft)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300">
                      副标题 / 一句话导语
                    </label>
                    <input
                      type="text"
                      value={draft.subtitle}
                      onChange={(e) => setDraft((prev) => ({ ...prev, subtitle: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      标签（逗号分隔）
                    </label>
                    <input
                      type="text"
                      value={draft.tags.join(", ")}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          tags: e.target.value
                            .split(/[,，]/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      关联课程模块（如 m1, m4, m12）
                    </label>
                    <input
                      type="text"
                      value={draft.relatedModuleIds.join(", ")}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          relatedModuleIds: e.target.value
                            .split(/[,，]/)
                            .map((s) => s.trim().toLowerCase())
                            .filter(Boolean),
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 font-mono text-xs text-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300">
                      封面配图 URL（可选，用于 OpenGraph / 头图展示）
                    </label>
                    <input
                      type="text"
                      value={draft.coverImageUrl || ""}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          coverImageUrl: e.target.value.trim() || undefined,
                        }))
                      }
                      placeholder="/assets/aistudio/image_c6791953.png 或 https://..."
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 font-mono text-xs text-white"
                    />
                  </div>

                  {draft.contentType === "video" && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          视频播放地址（B站 / 视频号外链）
                        </label>
                        <input
                          type="url"
                          value={draft.videoEmbed?.url || ""}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              videoEmbed: {
                                platform: prev.videoEmbed?.platform || "bilibili",
                                platformLabel:
                                  prev.videoEmbed?.platformLabel || "B站 / 视频号同步实录",
                                url: e.target.value,
                                duration: prev.videoEmbed?.duration || "10:00",
                                coverCaption: prev.videoEmbed?.coverCaption || prev.title || "课程视频",
                                coverImageUrl: prev.videoEmbed?.coverImageUrl || prev.coverImageUrl,
                              },
                            }))
                          }
                          placeholder="https://www.bilibili.com/video/..."
                          className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 font-mono text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300">
                          视频时长（如 14:35）
                        </label>
                        <input
                          type="text"
                          value={draft.videoEmbed?.duration || ""}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              videoEmbed: {
                                platform: prev.videoEmbed?.platform || "bilibili",
                                platformLabel:
                                  prev.videoEmbed?.platformLabel || "B站 / 视频号同步实录",
                                url: prev.videoEmbed?.url || "https://www.bilibili.com/",
                                duration: e.target.value,
                                coverCaption: prev.videoEmbed?.coverCaption || prev.title || "课程视频",
                                coverImageUrl: prev.videoEmbed?.coverImageUrl || prev.coverImageUrl,
                              },
                            }))
                          }
                          placeholder="14:35"
                          className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 font-mono text-xs text-white"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-medium text-slate-300">
                      正文 Markdown *（支持 Frontmatter、## 目录、[[双向链接]] 与 ## Q1：问答）
                    </label>
                    <button
                      type="button"
                      onClick={() => setPreviewMarkdown((v) => !v)}
                      className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#05070e] px-2.5 py-1 text-[11px] text-[#00d2ff] hover:border-[#00d2ff]/50 cursor-pointer"
                    >
                      <Eye className="h-3 w-3" />
                      {previewMarkdown ? "返回源码编辑" : "实时排版预览"}
                    </button>
                  </div>
                  {previewMarkdown ? (
                    <div className="mt-1 max-h-64 overflow-y-auto rounded-md border border-white/[0.12] bg-[#05070e] p-4 text-xs text-slate-300">
                      <ReactMarkdown
                        components={{
                          h2: ({ children }) => (
                            <h2 className="mt-4 mb-2 border-b border-white/10 pb-1 text-sm font-bold text-white">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="mt-3 mb-1 text-xs font-semibold text-slate-100">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => <p className="my-2 leading-relaxed">{children}</p>,
                          ul: ({ children }) => (
                            <ul className="my-2 ml-4 list-disc space-y-1">{children}</ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="my-2 ml-4 list-decimal space-y-1">{children}</ol>
                          ),
                          strong: ({ children }) => (
                            <strong className="font-semibold text-white">{children}</strong>
                          ),
                        }}
                      >
                        {draft.bodyMarkdown || "*尚未输入正文内容*"}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <textarea
                      rows={9}
                      value={draft.bodyMarkdown}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, bodyMarkdown: e.target.value }))
                      }
                      placeholder="可直接粘贴含 --- Frontmatter --- 的 Markdown 全文..."
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] p-3 font-mono text-xs leading-relaxed text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  )}
                </div>

                <div className="grid gap-3 border-t border-white/[0.08] pt-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      GEO 核心直答摘要（Direct Answer，供读者速览与 AI 引文抽取）
                    </label>
                    <textarea
                      rows={2}
                      value={draft.geoDirectAnswer || ""}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          geoDirectAnswer: e.target.value,
                          summary: prev.summary || e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] p-2.5 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      GEO 关键要点（Key Takeaways，每行 1 条）
                    </label>
                    <textarea
                      rows={3}
                      value={(draft.geoKeyTakeaways || []).join("\n")}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          geoKeyTakeaways: e.target.value
                            .split(/\r?\n/)
                            .map((line) => line.trim())
                            .filter(Boolean),
                        }))
                      }
                      placeholder="每行一条可独立引用的工程结论或验收门槛..."
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] p-2.5 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300">
                      SEO Meta Title / Meta Description / Keywords
                    </label>
                    <input
                      type="text"
                      value={draft.seoTitle || ""}
                      onChange={(e) => setDraft((prev) => ({ ...prev, seoTitle: e.target.value }))}
                      placeholder="SEO 标题（18–65 字符）"
                      className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={draft.seoDescription || ""}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, seoDescription: e.target.value }))
                      }
                      placeholder="SEO Meta Description（60–165 字符）"
                      className="mt-2 w-full rounded-md border border-white/[0.12] bg-[#05070e] p-2.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={(draft.seoKeywords || []).join(", ")}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          seoKeywords: e.target.value
                            .split(/[,，]/)
                            .map((s) => s.trim())
                            .filter(Boolean),
                        }))
                      }
                      placeholder="SEO 关键词（逗号分隔，例如：AI Coding, DoD门禁, MCP）"
                      className="mt-2 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div className="rounded-md border border-white/[0.08] bg-[#05070e] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-200">
                        结构化 FAQ 问答（同步输出 Schema.org FAQPage）
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            faqItems: [
                              ...(prev.faqItems || []),
                              { question: "", answer: "" },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-[#00d2ff] hover:border-[#00d2ff]/50 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        添加问答
                      </button>
                    </div>
                    {(draft.faqItems || []).length > 0 && (
                      <div className="mt-2.5 space-y-2.5">
                        {(draft.faqItems || []).map((faq, idx) => (
                          <div
                            key={idx}
                            className="space-y-1.5 rounded border border-white/[0.06] bg-[#0b0f19] p-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={faq.question}
                                onChange={(e) =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    faqItems: (prev.faqItems || []).map((item, fIdx) =>
                                      fIdx === idx ? { ...item, question: e.target.value } : item
                                    ),
                                  }))
                                }
                                placeholder={`问题 Q${idx + 1}`}
                                className="flex-1 rounded border border-white/[0.1] bg-[#05070e] px-2.5 py-1 text-xs text-white"
                              />
                              <button
                                type="button"
                                aria-label={`移除问答 ${idx + 1}`}
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    faqItems: (prev.faqItems || []).filter((_, fIdx) => fIdx !== idx),
                                  }))
                                }
                                className="rounded border border-white/10 p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                            <textarea
                              rows={2}
                              value={faq.answer}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  faqItems: (prev.faqItems || []).map((item, fIdx) =>
                                    fIdx === idx ? { ...item, answer: e.target.value } : item
                                  ),
                                }))
                              }
                              placeholder="简明直白的工程回答..."
                              className="w-full rounded border border-white/[0.1] bg-[#05070e] px-2.5 py-1.5 text-xs text-slate-200"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Live 8-Point SEO & GEO Audit */}
              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#00d2ff]">
                      Deterministic SEO &amp; GEO Check
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      实时质量体检（{liveAudit.passedCount}/{liveAudit.totalCount} 项达标）
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleAutoEnrichSeoGeo()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#00d2ff]/45 bg-[#00d2ff]/12 px-3 py-1.5 text-xs font-semibold text-[#00d2ff] hover:bg-[#00d2ff]/20 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    自动补全 SEO/GEO
                  </button>
                </div>

                <div className="space-y-2">
                  {liveAudit.checks.map((chk) => (
                    <div
                      key={chk.key}
                      className="rounded-md border border-white/[0.07] bg-[#05070e] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-medium text-slate-200">
                          {chk.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                          )}
                          {chk.label}
                        </span>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            chk.passed ? "text-emerald-300" : "text-amber-300"
                          }`}
                        >
                          {chk.detail}
                        </span>
                      </div>
                      {!chk.passed && chk.suggestion && (
                        <p className="mt-1 pl-5 text-[11px] text-slate-400">{chk.suggestion}</p>
                      )}
                    </div>
                  ))}
                </div>

                {draft.faqItems && draft.faqItems.length > 0 && (
                  <div className="rounded-md border border-white/[0.08] bg-[#05070e] p-3 text-xs">
                    <div className="font-mono text-[11px] text-slate-400">
                      即将同步输出的 FAQPage Schema（{draft.faqItems.length} 组）
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {draft.faqItems.map((faq, idx) => (
                        <li key={idx} className="text-slate-300">
                          <span className="font-semibold text-white">Q: {faq.question}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleExportCurrentDraftMarkdown}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#05070e] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-[#00d2ff]/50 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#00d2ff]" />
                    导出 .md
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSaveEditorPost()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-400 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {busy
                      ? "正在保存..."
                      : isStaff
                      ? "保存到云端专栏并同步 Sitemap / llms.txt"
                      : "保存到本地预览专栏并立即查看"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

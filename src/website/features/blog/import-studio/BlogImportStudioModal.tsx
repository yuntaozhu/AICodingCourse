import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  FileUp,
  Globe,
  X,
} from "lucide-react";
import type { BlogPostRecord, BlogPostStatus } from "@/data/blogPosts";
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
import FileImportTab from "@/website/features/blog/import-studio/FileImportTab";
import MarkdownEditorTab from "@/website/features/blog/import-studio/MarkdownEditorTab";
import UrlImportTab from "@/website/features/blog/import-studio/UrlImportTab";
import {
  createBlankDraft,
  type StagedBlogFile,
  type StudioStatusNotice,
  type StudioTab,
} from "@/website/features/blog/import-studio/types";
import NativeDialog from "@/website/shared/ui/NativeDialog";

interface BlogImportStudioModalProps {
  open: boolean;
  isStaff: boolean;
  initialPost?: BlogPostRecord | null;
  onClose: () => void;
  onImportedOrSaved: (posts: BlogPostRecord[], openSlug?: string) => void;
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
  const [stagedFiles, setStagedFiles] = useState<StagedBlogFile[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [urlSeries, setUrlSeries] = useState("外部精选技术解析");
  const [urlStatus, setUrlStatus] = useState<BlogPostStatus>("draft");

  const [busy, setBusy] = useState(false);
  const [statusNotice, setStatusNotice] = useState<StudioStatusNotice | null>(null);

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

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setStatusNotice(null);
    const parsedBatch: StagedBlogFile[] = [];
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
        text: "外链网页实时抓取仅对已登录的主讲人或助教开放。你可以先切换到「文件导入」或「Markdown 编辑」进行本地预览。",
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
    <NativeDialog
      open={open}
      onClose={onClose}
      closedBy="any"
      labelledBy="blog-import-studio-title"
      className="max-w-5xl overflow-hidden border-white/[0.12] bg-[#070a12] text-slate-100"
    >
      <div className="flex max-h-[90vh] flex-col overflow-hidden bg-[#070a12] text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0b0f19] px-6 py-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#00d2ff]">
              Blog Importer · SEO &amp; GEO Studio
            </div>
            <h1 id="blog-import-studio-title" className="mt-0.5 text-lg font-bold text-white">
              专栏文章导入与 GEO / SEO 结构化工作台
            </h1>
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
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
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
            <FileImportTab
              stagedFiles={stagedFiles}
              defaultBatchStatus={defaultBatchStatus}
              busy={busy}
              onDefaultBatchStatusChange={setDefaultBatchStatus}
              onFilesSelected={(files) => void handleFilesSelected(files)}
              onStageSample={(sampleFile, firstPost) => {
                setStagedFiles((prev) => [...prev, sampleFile]);
                if (firstPost) setDraft(firstPost);
              }}
              onEditPost={(post) => {
                setDraft(post);
                setActiveTab("editor");
              }}
              onRemoveFile={(idx) =>
                setStagedFiles((prev) => prev.filter((_, fIdx) => fIdx !== idx))
              }
              onCommitBatchImport={() => void handleCommitBatchImport()}
            />
          )}

          {activeTab === "url" && (
            <UrlImportTab
              urlInput={urlInput}
              urlSeries={urlSeries}
              urlStatus={urlStatus}
              busy={busy}
              onUrlInputChange={setUrlInput}
              onUrlSeriesChange={setUrlSeries}
              onUrlStatusChange={setUrlStatus}
              onImportFromUrl={() => void handleImportFromUrl()}
            />
          )}

          {activeTab === "editor" && (
            <MarkdownEditorTab
              draft={draft}
              setDraft={setDraft}
              liveAudit={liveAudit}
              isStaff={isStaff}
              busy={busy}
              onAutoEnrichSeoGeo={() => void handleAutoEnrichSeoGeo()}
              onExportCurrentDraftMarkdown={handleExportCurrentDraftMarkdown}
              onSaveEditorPost={() => void handleSaveEditorPost()}
            />
          )}
        </div>
      </div>
    </NativeDialog>
  );
}

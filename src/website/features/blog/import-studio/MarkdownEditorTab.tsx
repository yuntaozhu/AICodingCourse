import { useState, type Dispatch, type SetStateAction } from "react";
import ReactMarkdown from "react-markdown";
import { safeMarkdownUrlTransform } from "@/lib/safeMarkdownUrl";
import {
  Eye,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  BlogContentType,
  BlogEditorialKind,
  BlogMaturityStage,
  BlogPostRecord,
  BlogPostStatus,
} from "@/data/blogPosts";
import { slugifyBlogText, type BlogSeoAuditReport } from "@/data/blogSeoAndImport";
import MarkdownEditorGeoAuditPanel from "@/website/features/blog/import-studio/MarkdownEditorGeoAuditPanel";
import {
  applyCuratedTilTemplate,
  applyEmpiricalTemplate,
} from "@/website/features/blog/import-studio/types";

interface MarkdownEditorTabProps {
  draft: BlogPostRecord;
  setDraft: Dispatch<SetStateAction<BlogPostRecord>>;
  liveAudit: BlogSeoAuditReport;
  isStaff: boolean;
  busy: boolean;
  onAutoEnrichSeoGeo: () => void;
  onExportCurrentDraftMarkdown: () => void;
  onSaveEditorPost: () => void;
}

export default function MarkdownEditorTab({
  draft,
  setDraft,
  liveAudit,
  isStaff,
  busy,
  onAutoEnrichSeoGeo,
  onExportCurrentDraftMarkdown,
  onSaveEditorPost,
}: MarkdownEditorTabProps) {
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [adversarialNotes, setAdversarialNotes] = useState<string[] | null>(null);

  const runAdversarialReview = () => {
    const notes: string[] = [];
    const body = draft.bodyMarkdown || "";
    const geo = (draft.geoDirectAnswer || "").trim();
    if (geo.length < 25 || geo.length > 120) {
      notes.push("GEO 直答不在 25–120 字可引用区间，请压缩为独立结论句。");
    }
    if (!(draft.evidenceChain || []).length && draft.editorialKind !== "curated_til") {
      notes.push("实证文缺少证据链：请补数据 / 仓库 / 截图 / 失败日志 / 论文之一。");
    }
    if (draft.editorialKind === "curated_til" && !/(我认为|我们主张|结论是|不建议|立场)/.test(body + geo)) {
      notes.push("工程笔记未检测到鲜明立场句，请写明主张与反对什么。");
    }
    if (/(什么是|入门教程|从零开始|保姆级|完整指南)/.test(`${draft.title}\n${body.slice(0, 800)}`)) {
      notes.push("疑似 How-to 百科模板：请改为实验复盘或工程立场，删除「是什么」开篇。");
    }
    if (!/失败|踩坑|对照|复现|指标|截图|假设/.test(body) && draft.editorialKind === "empirical") {
      notes.push("正文缺少失败记录 / 对照 / 指标等实证信号，读者无法核验「作者在场」。");
    }
    if ((draft.relatedModuleIds || []).length === 0 && !(draft.series || "").trim()) {
      notes.push("未关联课程模块或专题归属，发布后缺少学习路径衔接。");
    }
    if (notes.length === 0) {
      notes.push("未发现明显漏洞。仍建议人工通读反例：若结论被推翻，证据链是否仍成立？");
    }
    setAdversarialNotes(notes);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start">
      {/* Left: Article + GEO Editor */}
      <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDraft((prev) => applyEmpiricalTemplate(prev))}
            className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:border-emerald-400 cursor-pointer"
          >
            一键模板：实证复盘
          </button>
          <button
            type="button"
            onClick={() => setDraft((prev) => applyCuratedTilTemplate(prev))}
            className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:border-sky-400 cursor-pointer"
          >
            一键模板：工程笔记
          </button>
          <button
            type="button"
            onClick={runAdversarialReview}
            className="rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:border-amber-400 cursor-pointer"
          >
            对抗性审稿（挑刺与补证）
          </button>
        </div>
        {adversarialNotes && (
          <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-100">
            <div className="font-semibold text-amber-200">对抗性审稿清单（不代写正文）</div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {adversarialNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        )}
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

          <div>
            <label className="block text-xs font-medium text-slate-300">内容契约</label>
            <select
              value={draft.editorialKind || "empirical"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  editorialKind: e.target.value as BlogEditorialKind,
                }))
              }
              className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
            >
              <option value="empirical">一手实证 (empirical)</option>
              <option value="curated_til">工程笔记 (curated_til)</option>
              <option value="evergreen_synthesis">常青综合 (evergreen_synthesis)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">花园成熟度</label>
            <select
              value={draft.maturityStage || "evergreen"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  maturityStage: e.target.value as BlogMaturityStage,
                }))
              }
              className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-1.5 text-xs text-white"
            >
              <option value="seedling">seedling · 新芽</option>
              <option value="growing">growing · 生长中</option>
              <option value="evergreen">evergreen · 常青</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300">
              证据链（每行：type|label|note 或 type|label|url|note，type=data/repo/screenshot/failure_log/paper）
            </label>
            <textarea
              rows={3}
              value={(draft.evidenceChain || [])
                .map((e) =>
                  e.url
                    ? `${e.type}|${e.label}|${e.url}|${e.note || ""}`
                    : `${e.type}|${e.label}|${e.note || ""}`
                )
                .join("\n")}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  evidenceChain: e.target.value
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line) => {
                      const parts = line.split("|").map((p) => p.trim());
                      const typeRaw = parts[0] || "data";
                      const type = (
                        ["data", "repo", "screenshot", "failure_log", "paper"] as const
                      ).includes(typeRaw as "data")
                        ? (typeRaw as "data" | "repo" | "screenshot" | "failure_log" | "paper")
                        : "data";
                      if (parts.length >= 4) {
                        return {
                          type,
                          label: parts[1] || "证据",
                          url: parts[2],
                          note: parts.slice(3).join("|"),
                        };
                      }
                      return {
                        type,
                        label: parts[1] || "证据",
                        note: parts.slice(2).join("|") || "",
                      };
                    }),
                }))
              }
              placeholder="data|实验指标表|2026-03 对照结果&#10;repo|复现仓库|https://github.com/...|含失败分支"
              className="mt-1 w-full rounded-md border border-white/[0.12] bg-[#05070e] p-2.5 font-mono text-[11px] text-white focus:border-[#00d2ff] focus:outline-none"
            />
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-xs font-medium text-slate-300">
              正文 Markdown *（支持 Frontmatter、## 目录、[[双向链接]] 与 ## Q1：问答）
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {!previewMarkdown && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        bodyMarkdown: `${prev.bodyMarkdown}\n\n\`\`\`mermaid\nflowchart LR\n  A["输入与校验"] --> B["核心处理"]\n  B --> C["输出与验收"]\n\`\`\`\n`,
                      }))
                    }
                    className="rounded border border-white/15 bg-[#05070e] px-2 py-1 text-[11px] text-slate-300 hover:border-sky-400/50 hover:text-white cursor-pointer"
                  >
                    + 流程图
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        bodyMarkdown: `${prev.bodyMarkdown}\n\n\`\`\`depth-lens\n:::axiom\n这里写核心工程公理。\n:::mechanism\n这里写具体运行机制。\n:::evidence\n这里写实测指标或案例证据。\n\`\`\`\n`,
                      }))
                    }
                    className="rounded border border-white/15 bg-[#05070e] px-2 py-1 text-[11px] text-slate-300 hover:border-sky-400/50 hover:text-white cursor-pointer"
                  >
                    + 三层透镜
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        bodyMarkdown: `${prev.bodyMarkdown}\n\n\`\`\`explorable-causal\n{\n  "nodes": [\n    { "id": "a", "label": "前置约束" },\n    { "id": "b", "label": "受控输出" }\n  ],\n  "edges": [\n    { "from": "a", "to": "b" }\n  ]\n}\n\`\`\`\n`,
                      }))
                    }
                    className="rounded border border-white/15 bg-[#05070e] px-2 py-1 text-[11px] text-slate-300 hover:border-sky-400/50 hover:text-white cursor-pointer"
                  >
                    + 因果图
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setPreviewMarkdown((v) => !v)}
                className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#05070e] px-2.5 py-1 text-[11px] text-[#00d2ff] hover:border-[#00d2ff]/50 cursor-pointer"
              >
                <Eye className="h-3 w-3" />
                {previewMarkdown ? "返回源码编辑" : "实时排版预览"}
              </button>
            </div>
          </div>
          {previewMarkdown ? (
            <div className="mt-1 max-h-64 overflow-y-auto rounded-md border border-white/[0.12] bg-[#05070e] p-4 text-xs text-slate-300">
              <ReactMarkdown
                urlTransform={safeMarkdownUrlTransform}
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
      <MarkdownEditorGeoAuditPanel
        draft={draft}
        liveAudit={liveAudit}
        isStaff={isStaff}
        busy={busy}
        onAutoEnrichSeoGeo={onAutoEnrichSeoGeo}
        onExportCurrentDraftMarkdown={onExportCurrentDraftMarkdown}
        onSaveEditorPost={onSaveEditorPost}
      />
    </div>
  );
}

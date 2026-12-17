import { CheckCircle2, FileUp, Plus, Trash2 } from "lucide-react";
import type { BlogPostRecord, BlogPostStatus } from "@/data/blogPosts";
import {
  auditBlogSeoAndGeo,
  MARKDOWN_FRONTMATTER_STARTER,
  parseImportedBlogBundle,
} from "@/data/blogSeoAndImport";
import type { StagedBlogFile } from "./types";

interface FileImportTabProps {
  stagedFiles: StagedBlogFile[];
  defaultBatchStatus: BlogPostStatus;
  busy: boolean;
  onDefaultBatchStatusChange: (status: BlogPostStatus) => void;
  onFilesSelected: (files: FileList | null) => void;
  onStageSample: (sampleFile: StagedBlogFile, firstPost?: BlogPostRecord) => void;
  onEditPost: (post: BlogPostRecord) => void;
  onRemoveFile: (index: number) => void;
  onCommitBatchImport: () => void;
}

export default function FileImportTab({
  stagedFiles,
  defaultBatchStatus,
  busy,
  onDefaultBatchStatusChange,
  onFilesSelected,
  onStageSample,
  onEditPost,
  onRemoveFile,
  onCommitBatchImport,
}: FileImportTabProps) {
  return (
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
              onChange={(e) => onFilesSelected(e.target.files)}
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
              onStageSample(
                {
                  filename: "agent-workflow-dod-gate-guide.md",
                  content: MARKDOWN_FRONTMATTER_STARTER,
                  parsed: sample,
                },
                sample[0]
              );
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
                onChange={(e) => onDefaultBatchStatusChange(e.target.value as BlogPostStatus)}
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
                        onClick={() => onEditPost(post)}
                        className="rounded border border-white/15 px-2.5 py-1 text-slate-200 hover:border-[#00d2ff]/50 cursor-pointer"
                      >
                        编辑优化
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFile(idx)}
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
              onClick={onCommitBatchImport}
              className="inline-flex items-center gap-2 rounded-md bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              {busy ? "正在导入..." : "确认导入并生成 SEO/GEO 索引"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

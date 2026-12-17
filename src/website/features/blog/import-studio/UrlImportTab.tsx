import { Globe } from "lucide-react";
import type { BlogPostStatus } from "@/data/blogPosts";

interface UrlImportTabProps {
  urlInput: string;
  urlSeries: string;
  urlStatus: BlogPostStatus;
  busy: boolean;
  onUrlInputChange: (value: string) => void;
  onUrlSeriesChange: (value: string) => void;
  onUrlStatusChange: (status: BlogPostStatus) => void;
  onImportFromUrl: () => void;
}

export default function UrlImportTab({
  urlInput,
  urlSeries,
  urlStatus,
  busy,
  onUrlInputChange,
  onUrlSeriesChange,
  onUrlStatusChange,
  onImportFromUrl,
}: UrlImportTabProps) {
  return (
    <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#0b0f19] p-6">
      <div>
        <h3 className="text-sm font-bold text-white">外部公开技术文章 URL 一键采集与转换</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          输入公开可访问的博客、文档或 Raw Markdown 链接。服务端已配置 SSRF 防护，严格拒绝 localhost、内网与云元数据 IP。系统会自动剥离导航与脚本，并将正文转为标准 Markdown 和 GEO 结构化摘要。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-300">目标公开网页 URL</label>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => onUrlInputChange(e.target.value)}
            placeholder="https://example.org/posts/agent-boundaries"
            className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#00d2ff] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">归属专栏系列</label>
          <input
            type="text"
            value={urlSeries}
            onChange={(e) => onUrlSeriesChange(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#05070e] px-3 py-2 text-xs text-white focus:border-[#00d2ff] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300">导入后初始状态</label>
          <select
            value={urlStatus}
            onChange={(e) => onUrlStatusChange(e.target.value as BlogPostStatus)}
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
          onClick={onImportFromUrl}
          className="inline-flex items-center gap-2 rounded-md bg-[#00d2ff] px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 cursor-pointer"
        >
          <Globe className="h-4 w-4" />
          {busy ? "正在抓取与转换..." : "安全抓取并转为专栏文章"}
        </button>
      </div>
    </div>
  );
}

import { AlertTriangle, CheckCircle2, Download, Sparkles } from "lucide-react";
import type { BlogPostRecord } from "@/data/blogPosts";
import type { BlogSeoAuditReport } from "@/data/blogSeoAndImport";

interface MarkdownEditorGeoAuditPanelProps {
  draft: BlogPostRecord;
  liveAudit: BlogSeoAuditReport;
  isStaff: boolean;
  busy: boolean;
  onAutoEnrichSeoGeo: () => void;
  onExportCurrentDraftMarkdown: () => void;
  onSaveEditorPost: () => void;
}

/** Live 8-point SEO/GEO audit checklist, FAQPage schema preview, and save/export actions. */
export default function MarkdownEditorGeoAuditPanel({
  draft,
  liveAudit,
  isStaff,
  busy,
  onAutoEnrichSeoGeo,
  onExportCurrentDraftMarkdown,
  onSaveEditorPost,
}: MarkdownEditorGeoAuditPanelProps) {
  return (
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
          onClick={onAutoEnrichSeoGeo}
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
          onClick={onExportCurrentDraftMarkdown}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#05070e] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-[#00d2ff]/50 whitespace-nowrap cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#00d2ff]" />
          导出 .md
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onSaveEditorPost}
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
  );
}

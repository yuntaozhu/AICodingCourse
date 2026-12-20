import { useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FilePlus2,
  Info,
  Link2Off,
  Sparkles,
  Unlink,
} from "lucide-react";
import { lintPersonalVault, type KbLintIssue, type KbLintSeverity } from "@/data/kbLint";
import type { PersonalVaultItem } from "@/data/personalVaultStore";

interface VaultKbLintPanelProps {
  items: PersonalVaultItem[];
  onOpenItem: (itemId: string) => void;
  onCreateNoteFromLink: (title: string) => void;
}

export default function VaultKbLintPanel({
  items,
  onOpenItem,
  onCreateNoteFromLink,
}: VaultKbLintPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<"all" | KbLintSeverity>("all");
  const report = useMemo(() => lintPersonalVault(items), [items]);

  const filteredIssues = useMemo(
    () =>
      severityFilter === "all"
        ? report.issues
        : report.issues.filter((i) => i.severity === severityFilter),
    [report.issues, severityFilter]
  );

  const scoreTone =
    report.healthScore >= 85
      ? "text-emerald-700 border-emerald-200 bg-emerald-50"
      : report.healthScore >= 60
      ? "text-amber-700 border-amber-200 bg-amber-50"
      : "text-rose-700 border-rose-200 bg-rose-50";

  const renderIcon = (issue: KbLintIssue) => {
    if (issue.ruleId === "broken_wikilink") {
      return <Link2Off className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
    }
    if (issue.ruleId === "orphan_note") {
      return <Unlink className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
    }
    if (issue.severity === "warn") {
      return <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
    }
    if (issue.severity === "error") {
      return <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
    }
    return <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono font-semibold text-sky-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KB LINT · 确定性知识库体检（零模型开销）</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            扫描 {report.totalItems} 条有效笔记 · 发现 {report.issues.length} 项改进建议
          </h3>
        </div>

        <div className={`px-4 py-2.5 rounded-xl border text-center shrink-0 ${scoreTone}`}>
          <div className="text-[10px] font-mono uppercase">健康度评分</div>
          <div className="text-2xl font-bold font-mono tabular-nums">{report.healthScore}</div>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-slate-500 font-mono text-[11px]">断链 [[wikilink]]</div>
          <div className="text-lg font-bold text-rose-700 mt-0.5 tabular-nums">
            {report.brokenLinkCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-slate-500 font-mono text-[11px]">孤岛笔记</div>
          <div className="text-lg font-bold text-amber-700 mt-0.5 tabular-nums">
            {report.orphanCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-slate-500 font-mono text-[11px]">重复标题</div>
          <div className="text-lg font-bold text-amber-700 mt-0.5 tabular-nums">
            {report.duplicateTitleCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-slate-500 font-mono text-[11px]">待核验上游更新</div>
          <div className="text-lg font-bold text-sky-700 mt-0.5 tabular-nums">
            {report.pendingUpdateCount}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(
          [
            { id: "all", label: `全部 (${report.issues.length})` },
            { id: "error", label: "断链 / 错误" },
            { id: "warn", label: "孤岛 / 重复" },
            { id: "info", label: "更新与标签提示" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSeverityFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
              severityFilter === tab.id
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Issue list */}
      {filteredIssues.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-1.5">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
          <div className="text-sm font-semibold text-emerald-900">当前筛选下没有需要处理的问题</div>
          <p className="text-xs text-emerald-700">
            你的个人知识库双链结构完整、元数据清晰。
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
          {filteredIssues.map((issue) => (
            <div
              key={issue.id}
              className="p-3.5 bg-white hover:bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {renderIcon(issue)}
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-semibold text-slate-900 truncate">
                    {issue.itemTitle}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{issue.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {issue.suggestedTargetTitle && (
                  <button
                    type="button"
                    onClick={() => onCreateNoteFromLink(issue.suggestedTargetTitle!)}
                    className="px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>一键补建笔记</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenItem(issue.itemId)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-sky-400 text-slate-700 text-[11px] font-medium cursor-pointer"
                >
                  打开笔记 →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

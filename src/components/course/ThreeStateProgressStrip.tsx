import { BookOpenCheck, CheckCircle2, ClipboardCheck, ShieldCheck } from "lucide-react";
import type { ThreeStateModuleProgress } from "@/data/lessonBlueprints";

interface ThreeStateProgressStripProps {
  progress: ThreeStateModuleProgress | null;
  compact?: boolean;
}

export default function ThreeStateProgressStrip({
  progress,
  compact = false,
}: ThreeStateProgressStripProps) {
  if (!progress) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        登录后可同步本模块的「主动采样质量 / 瞬时与稳态内化 / 高阶协同增益评审」三态独立档案。
      </div>
    );
  }

  const { participation, masteryEvidence, instructorVerdict, bayesianTelemetry } = progress;

  const masteryTag =
    bayesianTelemetry?.masteryTier === "steady_internalized"
      ? "稳态内化"
      : bayesianTelemetry?.masteryTier === "instant_pass"
      ? "瞬时通过"
      : masteryEvidence.hasVerifiedMastery
      ? "已达标"
      : "待实证";

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${
        compact ? "p-3" : "p-4"
      } space-y-3`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span className="font-semibold text-slate-800">
          三态独立认知实证（严禁以浏览或 AI 代劳计分 · 区分瞬时通过与稳态内化）
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-[11px]">
          {bayesianTelemetry && (
            <>
              <span className="text-sky-700">
                P(know)={(bayesianTelemetry.pKnow * 100).toFixed(0)}%
              </span>
              <span className="text-slate-600">
                D_KL={bayesianTelemetry.klDivergence.toFixed(2)}
              </span>
              <span
                className={
                  bayesianTelemetry.cognitiveDebtRiskScore >= 0.4
                    ? "text-rose-600"
                    : "text-emerald-700"
                }
              >
                债务={(bayesianTelemetry.cognitiveDebtRiskScore * 100).toFixed(0)}%
              </span>
            </>
          )}
          <span>模块 {progress.moduleId.toUpperCase()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        {/* 1. Active Sampling Quality */}
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <BookOpenCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>1. 主动采样质量</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 font-semibold ${
                participation.hasParticipation ? "text-sky-700" : "text-slate-400"
              }`}
            >
              {participation.hasParticipation ? "已采样探索" : "未开始"}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
            {participation.label}
          </p>
        </div>

        {/* 2. Instant vs Steady Mastery Evidence */}
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>2. 瞬时 vs 稳态内化</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 font-semibold ${
                bayesianTelemetry?.masteryTier === "steady_internalized"
                  ? "text-emerald-700"
                  : masteryEvidence.hasVerifiedMastery
                  ? "text-sky-700"
                  : "text-amber-700"
              }`}
            >
              {masteryTag}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
            {masteryEvidence.label}
          </p>
        </div>

        {/* 3. High-Order Synergy Verdict */}
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              {instructorVerdict.latestDecision === "approved" ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <ClipboardCheck className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              )}
              <span>3. 高阶协同增益评审</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 font-semibold ${
                instructorVerdict.latestDecision === "approved"
                  ? "text-emerald-700"
                  : instructorVerdict.latestDecision === "changes_requested"
                  ? "text-rose-600"
                  : "text-slate-500"
              }`}
            >
              {instructorVerdict.latestDecision === "approved"
                ? "已通过"
                : instructorVerdict.latestDecision === "changes_requested"
                ? "退回修改"
                : instructorVerdict.latestDecision === "submitted"
                ? "待审阅"
                : "未提交"}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
            {instructorVerdict.label}
          </p>
        </div>
      </div>
    </div>
  );
}

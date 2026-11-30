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
      <div className="rounded-xl border border-white/10 bg-[#0b0f19] px-4 py-3 text-xs text-slate-400">
        登录后可同步本模块的「参与完成 / 掌握证据 / 教师评价」三态独立档案。
      </div>
    );
  }

  const { participation, masteryEvidence, instructorVerdict } = progress;

  return (
    <div
      className={`rounded-xl border border-white/10 bg-[#0b0f19] ${
        compact ? "p-3" : "p-4"
      } space-y-2.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="font-medium text-slate-200">
          三态独立学习证据（浏览不等于掌握，AI 提示不计入评分）
        </span>
        <span className="font-mono tabular-nums">模块 {progress.moduleId.toUpperCase()}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        {/* 1. Completion / Participation */}
        <div className="p-3 rounded-lg border border-white/10 bg-white/[0.02] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <BookOpenCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>1. 参与完成</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 ${
                participation.hasParticipation ? "text-sky-300" : "text-slate-500"
              }`}
            >
              {participation.hasParticipation ? "已参与" : "未开始"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed tabular-nums">
            {participation.label}
          </p>
        </div>

        {/* 2. Mastery Evidence */}
        <div className="p-3 rounded-lg border border-white/10 bg-white/[0.02] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>2. 掌握证据</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 ${
                masteryEvidence.hasVerifiedMastery ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              {masteryEvidence.hasVerifiedMastery ? "已达标" : "待实证"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed tabular-nums">
            {masteryEvidence.label}
          </p>
        </div>

        {/* 3. Instructor Verdict */}
        <div className="p-3 rounded-lg border border-white/10 bg-white/[0.02] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              {instructorVerdict.latestDecision === "approved" ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <ClipboardCheck className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              )}
              <span>3. 教师评价</span>
            </span>
            <span
              className={`font-mono text-[11px] whitespace-nowrap shrink-0 ${
                instructorVerdict.latestDecision === "approved"
                  ? "text-emerald-300"
                  : instructorVerdict.latestDecision === "changes_requested"
                  ? "text-rose-300"
                  : "text-slate-400"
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
          <p className="text-[11px] text-slate-400 leading-relaxed tabular-nums">
            {instructorVerdict.label}
          </p>
        </div>
      </div>
    </div>
  );
}

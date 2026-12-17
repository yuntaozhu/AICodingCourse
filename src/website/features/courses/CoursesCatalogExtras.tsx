import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
  Lock,
  Sparkles,
  Terminal,
} from "lucide-react";
import { CASE_STUDY_RECORDS } from "@/data/caseStudies";
import { COURSE_LABS, COURSE_MODULES } from "@/data/courseCurriculum";
import {
  COMMERCIAL_BUNDLES,
  FRONTIER_KNOWLEDGE_UPDATES,
} from "@/data/coursesCatalogData";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface CoursesCatalogExtrasProps {
  hasPaidAccess: boolean;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string, queryParams?: string) => void;
  onOpenBilling: () => void;
  onOpenInquiry: () => void;
}

/** Frontier knowledge sync banner, commercial bundles, and engineering module/lab index. */
export default function CoursesCatalogExtras({
  hasPaidAccess,
  onNavigatePage,
  onEnterWorkspace,
  onOpenBilling,
  onOpenInquiry,
}: CoursesCatalogExtrasProps) {
  const [showEngineeringIndex, setShowEngineeringIndex] = useState(false);

  return (
    <>
      {/* Local Execution + Frontier AI Knowledge Sync Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
              <Terminal className="h-3.5 w-3.5" />
              <span>本地 AI Coding 实操 · 站内前沿知识同步</span>
            </div>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              不在网页里看录像，在你的本机用代码建起第二外脑
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              所有课程的脚本、规则文件、知识库与个人 AI 教练均在你本机运行，不向云端托管敏感工作数据。本站持续把最新 AI 研究论文、模型能力边界与反作弊检验模板整理成更新包。你可以直接同步到自己的外脑仓库。
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigatePage("blog")}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-700" />
            <span>浏览专栏与技术更新</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {FRONTIER_KNOWLEDGE_UPDATES.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-lg bg-slate-50 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                  <span>{item.tag}</span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>
              <div className="mt-3 border-t border-slate-200/70 pt-2.5 text-[11px] font-medium text-sky-700">
                {item.syncTarget}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Commercial Bundles */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="font-mono text-xs font-medium text-slate-500">
              PRICING & ACCESS
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              解锁方式与教学支持范围
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              全库畅学卡覆盖站内《AI Coding》14 个工程模块（22 个沙盘）与 6 大功能区第 1–11 门专题课。第 12 课《AI 原生量化系统实战营》含站外平台交付，作为独立实战营单独报名。
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {COMMERCIAL_BUNDLES.map((bundle) => {
            const isHighlighted = bundle.id === "all-access-pass";
            return (
              <div
                key={bundle.id}
                className={`flex flex-col justify-between rounded-xl border p-6 ${
                  isHighlighted
                    ? "border-sky-300 bg-sky-50/40"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] font-medium text-sky-700">
                    {bundle.badge}
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {bundle.title}
                    </span>
                    <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-sky-700">
                      {bundle.priceLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {bundle.description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-700">
                    {bundle.includes.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (bundle.actionType === "app") {
                      onEnterWorkspace(
                        "m1",
                        "organ=logic&course=youth-stem-maker&mode=coding",
                      );
                    } else if (bundle.actionType === "billing") {
                      onOpenBilling();
                    } else {
                      onOpenInquiry();
                    }
                  }}
                  className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
                    isHighlighted
                      ? "bg-sky-700 text-white hover:bg-sky-800"
                      : "border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {bundle.actionType === "billing" && !hasPaidAccess ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : null}
                  <span>{bundle.ctaLabel}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collapsible Engineering Module x Lab Index */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setShowEngineeringIndex((prev) => !prev)}
          className="flex w-full items-center justify-between px-6 py-4 text-left"
        >
          <div className="flex items-center gap-3">
            <Layers className="h-4 w-4 text-slate-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900">
                底层工程模块与沙盘总索引（{COURSE_MODULES.length} 模块 ×{" "}
                {COURSE_LABS.length} 核心沙盘 × {CASE_STUDY_RECORDS.length} 真实案例）
              </div>
              <div className="text-xs text-slate-500">
                供技术人员直接按 M1–M13 模块号或交互沙盘 ID 检索入口
              </div>
            </div>
          </div>
          {showEngineeringIndex ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showEngineeringIndex ? (
          <div className="border-t border-slate-200 px-6 py-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2.5 pr-4 font-mono">模块</th>
                    <th className="pb-2.5 pr-4">工程主题</th>
                    <th className="pb-2.5 pr-4">所属轨道</th>
                    <th className="pb-2.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COURSE_MODULES.map((mod) => (
                    <tr key={mod.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-4 font-mono font-semibold text-slate-800">
                        {mod.code}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">
                        {mod.title}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600">
                        {mod.trackId}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onEnterWorkspace(mod.id)}
                          className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline"
                        >
                          <span>打开模块</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Cpu className="h-3.5 w-3.5 text-sky-700" />
                <span>{COURSE_LABS.length} 个互动沙盘速查</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {COURSE_LABS.map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => onEnterWorkspace("m1")}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 hover:border-sky-300 hover:text-sky-700"
                  >
                    {lab.id} · {lab.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}

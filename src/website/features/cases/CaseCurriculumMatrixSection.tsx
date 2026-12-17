import { useState } from "react";
import { ArrowRight, BookOpen, Layers, Lock } from "lucide-react";
import { COURSE_MODULES, COURSE_TRACKS } from "@/data/courseCurriculum";
import {
  FIRST_HOUR_DEFAULT_CHECKLIST,
  STANDARD_STARTER_KIT_TREE,
} from "@/data/projectTemplatesPublic";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

interface CaseCurriculumMatrixSectionProps {
  trackCount: number;
  moduleCount: number;
  labCount: number;
  hasPaidAccess: boolean;
  onNavigatePage: (page: WebsitePageRoute) => void;
  onEnterWorkspace: (moduleId?: string) => void;
}

/** 14-module curriculum matrix with track selector and Starter Kit directory contract. */
export default function CaseCurriculumMatrixSection({
  trackCount,
  moduleCount,
  labCount,
  hasPaidAccess,
  onNavigatePage,
  onEnterWorkspace,
}: CaseCurriculumMatrixSectionProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    COURSE_TRACKS[0]?.id || "track-1",
  );

  return (
    <section id="curriculum-matrix" className="border-y border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-mono font-semibold text-sky-700 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>
                FULL CURRICULUM MATRIX · {trackCount} 条主线 · {moduleCount} 个模块 · {labCount} 个沙盘
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              完整课程模块清单与 Starter Kit 目录契约
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              M1 全单元与人机双向校准活体沙盘向所有访客免费开放。点击任意模块可直接进入工作台查看学习路线。你也可以在首页输入项目，获取老师确认的定制模块组合。
            </p>
            <button
              type="button"
              onClick={() => onNavigatePage("courses")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline cursor-pointer pt-1"
            >
              <span>按第二外脑 6 大功能区查看 12 门专题课程与模块大纲 (/courses)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {COURSE_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrackId(track.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  selectedTrackId === track.id
                    ? "bg-sky-700 text-white font-semibold"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-950"
                }`}
              >
                {track.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COURSE_MODULES.filter((mod) => {
            const activeTrack = COURSE_TRACKS.find((t) => t.id === selectedTrackId);
            return !activeTrack || activeTrack.moduleIds.includes(mod.id);
          }).map((mod) => {
            const isFree = mod.id === "m1";
            const unlocked = isFree || hasPaidAccess;
            return (
              <article
                key={mod.id}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-sky-700 font-semibold">{mod.code}</span>
                    <span
                      className={
                        unlocked
                          ? "text-emerald-700 font-medium"
                          : "text-slate-500 inline-flex items-center gap-1"
                      }
                    >
                      {!unlocked && <Lock className="w-3 h-3" />}
                      {isFree ? "免费样板" : unlocked ? "已解锁" : "付费模块"}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{mod.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {mod.learningObjectives[0] || mod.boundaryNote}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-slate-500">
                    交付：{mod.deliverables[0] || "工程规格与验证"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace(mod.id)}
                    className="inline-flex items-center gap-1 text-sky-700 font-semibold hover:underline cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>进入学习</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Starter Kit Standard Directory Contract */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="text-xs font-mono font-semibold text-sky-700">
              STANDARD STARTER KIT CONTRACT · 工程目录白名单契约
            </div>
            <div className="space-y-2 text-xs">
              {STANDARD_STARTER_KIT_TREE.map((node) => (
                <div
                  key={node.path}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  <div>
                    <code className="font-mono text-sky-700 font-semibold">{node.path}</code>
                    <p className="text-slate-600 mt-0.5">{node.purpose}</p>
                  </div>
                  <span
                    className={`font-mono text-[10px] shrink-0 font-semibold ${
                      node.writable ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {node.writable ? "可编辑" : "只读护栏"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="text-xs font-mono font-semibold text-emerald-700">
              FIRST HOUR CHECKLIST · 第一小时必做检查单
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              {FIRST_HOUR_DEFAULT_CHECKLIST.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2"
                >
                  <span className="font-mono text-emerald-700 font-semibold tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900">{item.label}</div>
                    <div className="text-[11px] text-slate-600 leading-relaxed">{item.detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M10 新增可视化页：交互对比随意像素间距 vs 4/8/12/16 离散刻度节奏。
 */
export default function ScaleSliderSlide() {
  const [discrete, setDiscrete] = useState(true);
  const gaps = discrete ? [8, 16, 16, 24] : [11, 19, 13, 27];

  return (
    <Slide backgroundColor="#020205" notes="M10 新增图 2：切换离散刻度与随意像素，看卡片排布整洁度差距。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m10" activeEntityId="design_tokens" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M10 图解 · 间距刻度
        </div>
        <h2 className={slideType.title}>为什么 4 / 8 / 12 / 16 离散刻度一眼就显得高级？</h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDiscrete(true)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              discrete ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100" : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            4/8/16 离散刻度（整齐）
          </button>
          <button
            type="button"
            onClick={() => setDiscrete(false)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              !discrete ? "border-rose-400/60 bg-rose-500/20 text-rose-100" : "border-white/15 bg-white/5 text-slate-300"
            }`}
          >
            随意像素 11/19/13/27（松散）
          </button>
        </div>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-5 flex flex-wrap items-stretch" style={{ gap: gaps[0] }}>
          {["总请求数", "P95 延迟", "错误率", "今日算力"].map((label, i) => (
            <div
              key={label}
              className="flex-1 min-w-[140px] rounded-lg border border-white/15 bg-white/[0.04]"
              style={{ padding: gaps[i] }}
            >
              <div className="text-xs font-mono text-slate-400">{label}</div>
              <div className="text-lg font-bold text-white mt-1">padding: {gaps[i]}px</div>
            </div>
          ))}
        </div>
      </SlideShell>
    </Slide>
  );
}

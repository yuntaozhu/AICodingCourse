import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M2 新增可视化页：用 Mafs 交互曲线演示“上下文越长，中间位置召回率越低”（Lost in the Middle）。
 */
export default function P20b() {
  const [contextK, setContextK] = useState(128);
  // 随上下文长度 k 增大，U 形曲线底部（50% 位置）下沉更深
  const dip = Math.min(0.72, 0.12 + (contextK / 200) * 0.58);
  const recallAt = (posNorm: number) => {
    // posNorm in [0, 10] -> [0%, 100%]
    const centered = (posNorm - 5) / 5; // [-1, 1]
    const val = (0.95 - dip * (1 - centered * centered)) * 100;
    return Math.max(15, Math.min(98, val)) / 20; // scale to [0, 5] in Mafs
  };
  const midRecall = Math.round(recallAt(5) * 20);

  return (
    <Slide backgroundColor="#020205" notes="M2 新增图 1：拖动上下文长度滑块，看中间位置信息的召回率如何骤降。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m2" activeEntityId="context_rot" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M2 图解 · 注意力稀释曲线
        </div>
        <h2 className={slideType.title}>越塞越笨的 U 形曲线：中间信息最先被忘掉</h2>
        <p className={`${slideType.body} text-slate-300`}>
          模型能记住开头和结尾，但当窗口塞满时，中段关键规则的召回率会掉到不及格。
        </p>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-sky-300">文档在窗口中的位置（0% 开头 → 50% 中段 → 100% 结尾）</span>
            <span className={midRecall < 55 ? "text-rose-300 font-bold" : "text-emerald-300 font-bold"}>
              中段（50% 处）召回率：{midRecall}%
            </span>
          </div>
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#04060c]">
            <Mafs height={210} viewBox={{ x: [-0.5, 10.5], y: [0, 5.2] }} preserveAspectRatio={false} pan={false} zoom={false}>
              <Coordinates.Cartesian xAxis={{ lines: 2, labels: false }} yAxis={{ lines: 1, labels: false }} />
              <Plot.OfX y={recallAt} color={midRecall < 55 ? "#fb7185" : "#34d399"} weight={3} />
              <Point x={5} y={recallAt(5)} color="#fbbf24" />
            </Mafs>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-200">
            <span className="shrink-0">当前窗口塞入总长度</span>
            <input
              type="range"
              min={16}
              max={200}
              step={8}
              value={contextK}
              onChange={(e) => setContextK(Number(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="w-16 text-right font-mono font-bold text-amber-300">{contextK}k</span>
          </label>
        </div>
      </SlideShell>
    </Slide>
  );
}

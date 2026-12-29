import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M12 新增可视化页：拖动证据置信阈值，权衡“幻觉率”与“误拒答率”。
 */
export default function ThresholdSimSlide() {
  const [threshold, setThreshold] = useState(0.65);
  const toX = (t: number) => t * 10;
  const hallucination = (x: number) => Math.max(0.2, 4.5 * Math.exp(-0.38 * x));
  const falseRefusal = (x: number) => Math.min(4.8, 0.25 + 0.045 * x * x);
  const curX = toX(threshold);
  const halPct = Math.round(hallucination(curX) * 18);
  const refPct = Math.round(falseRefusal(curX) * 18);

  return (
    <Slide backgroundColor="#020205" notes="M12 新增图 4：拖动拒答阈值滑块，看幻觉率下降与误拒答率上升的权衡。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m12" activeEntityId="citation_grounding" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M12 图解 · 拒答率与准确率
        </div>
        <h2 className={slideType.title}>把拒答门槛调到 {threshold.toFixed(2)}：幻觉率 {halPct}% vs 误拒答 {refPct}%</h2>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-4 space-y-3">
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#04060c]">
            <Mafs height={200} viewBox={{ x: [-0.4, 10.4], y: [0, 5.2] }} preserveAspectRatio={false} pan={false} zoom={false}>
              <Coordinates.Cartesian xAxis={{ lines: 2, labels: false }} yAxis={{ lines: 1, labels: false }} />
              <Plot.OfX y={hallucination} color="#fb7185" weight={2.8} />
              <Plot.OfX y={falseRefusal} color="#fbbf24" weight={2.8} />
              <Point x={curX} y={hallucination(curX)} color="#fb7185" />
              <Point x={curX} y={falseRefusal(curX)} color="#fbbf24" />
            </Mafs>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-rose-300">● 红线：编造幻觉率（{halPct}%）</span>
            <span className="text-amber-300">● 黄线：保守误拒答率（{refPct}%）</span>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-200">
            <span className="shrink-0">证据相似度门槛</span>
            <input
              type="range"
              min={0.2}
              max={0.95}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="w-12 text-right font-mono font-bold text-white">{threshold.toFixed(2)}</span>
          </label>
        </div>
      </SlideShell>
    </Slide>
  );
}

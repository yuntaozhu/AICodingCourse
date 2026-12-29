import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Gov 新增可视化页：拖动拦截阈值滑块，直观看到误报率与漏报率此消彼长。
 */
export default function GovThresholdSlide() {
  const [strictness, setStrictness] = useState(60);
  const toX = (s: number) => (s / 100) * 10;
  const missRate = (x: number) => Math.max(0.2, 4.6 * Math.exp(-0.34 * x));
  const falseAlarm = (x: number) => Math.min(4.7, 0.2 + 0.045 * x * x);
  const curX = toX(strictness);
  const missPct = Math.round(missRate(curX) * 16);
  const fpPct = Math.round(falseAlarm(curX) * 16);

  return (
    <Slide backgroundColor="#020205" notes="M13-Gov 新增图 3：拖动拦截严格度，体会误报率与漏报率如何取舍。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-gov" activeEntityId="go_nogo_signoff" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M13-Gov 图解 · 误报与漏报
        </div>
        <h2 className={slideType.title}>卡太松漏掉高危错误（{missPct}%），卡太紧误伤正常回答（{fpPct}%）</h2>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-4 space-y-3">
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#04060c]">
            <Mafs height={200} viewBox={{ x: [-0.4, 10.4], y: [0, 5.2] }} preserveAspectRatio={false} pan={false} zoom={false}>
              <Coordinates.Cartesian xAxis={{ lines: 2, labels: false }} yAxis={{ lines: 1, labels: false }} />
              <Plot.OfX y={missRate} color="#fb7185" weight={2.8} />
              <Plot.OfX y={falseAlarm} color="#38bdf8" weight={2.8} />
              <Point x={curX} y={missRate(curX)} color="#fb7185" />
              <Point x={curX} y={falseAlarm(curX)} color="#38bdf8" />
            </Mafs>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-rose-300">● 红线：高危漏报率（{missPct}%）</span>
            <span className="text-sky-300">● 蓝线：正常回答误报率（{fpPct}%）</span>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-200">
            <span className="shrink-0">风控拦截严格度</span>
            <input
              type="range"
              min={15}
              max={95}
              step={5}
              value={strictness}
              onChange={(e) => setStrictness(Number(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <span className="w-12 text-right font-mono font-bold text-white">{strictness}%</span>
          </label>
        </div>
      </SlideShell>
    </Slide>
  );
}

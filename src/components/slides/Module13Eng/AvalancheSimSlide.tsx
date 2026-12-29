import { useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M13-Eng 新增可视化页：交互拖动并发数，观察延迟与超时雪崩临界点。
 */
export default function AvalancheSimSlide() {
  const [conc, setConc] = useState(40);
  const toX = (c: number) => (c / 200) * 10;
  const latencySec = (x: number) => Math.min(4.9, 0.25 + 0.04 * Math.exp(0.55 * x));
  const curX = toX(conc);
  const sec = (latencySec(curX) * 4).toFixed(1);
  const overloaded = Number(sec) > 8;

  return (
    <Slide backgroundColor="#020205" notes="M13-Eng 新增图 3：拖动并发请求数，看为什么没设限流与熔断就会雪崩。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-3.5">
        <SlideOntologyBreadcrumb moduleId="m13-eng" activeEntityId="chaos_circuit" />
        <div className={`${slideType.eyebrow} font-mono text-rose-300 tracking-[0.2em]`}>
          M13-Eng 图解 · 压测雪崩点
        </div>
        <h2 className={slideType.title}>并发涨到 {conc} 时，响应延迟飙到 {sec}s{overloaded ? "（已触发雪崩）" : ""}</h2>

        <div className="rounded-xl border border-white/15 bg-[#060913] p-4 space-y-3">
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#04060c]">
            <Mafs height={200} viewBox={{ x: [-0.4, 10.4], y: [0, 5.2] }} preserveAspectRatio={false} pan={false} zoom={false}>
              <Coordinates.Cartesian xAxis={{ lines: 2, labels: false }} yAxis={{ lines: 1, labels: false }} />
              <Plot.OfX y={latencySec} color={overloaded ? "#fb7185" : "#38bdf8"} weight={3} />
              <Point x={curX} y={latencySec(curX)} color={overloaded ? "#fb7185" : "#34d399"} />
            </Mafs>
          </div>
          <label className="flex items-center gap-3 text-xs text-slate-200">
            <span className="shrink-0">同时在线并发请求数</span>
            <input
              type="range"
              min={10}
              max={200}
              step={10}
              value={conc}
              onChange={(e) => setConc(Number(e.target.value))}
              className="flex-1 accent-rose-400"
            />
            <span className="w-16 text-right font-mono font-bold text-white">{conc} req/s</span>
          </label>
        </div>
      </SlideShell>
    </Slide>
  );
}

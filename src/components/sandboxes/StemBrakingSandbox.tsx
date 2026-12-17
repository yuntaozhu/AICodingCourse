import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, SlidersHorizontal } from "lucide-react";

/**
 * 1 分钟物理“AI 错解显微镜”交互沙盘：
 * 对比直接套公式 v = v0 - a * t 导致的“刹车倒车幻觉”与确定性截断 np.maximum(v0 - a * t, 0)。
 */
export default function StemBrakingSandbox() {
  const [v0, setV0] = useState(20);
  const [accel, setAccel] = useState(5);
  const [time, setTime] = useState(6);

  const stats = useMemo(() => {
    const tStop = v0 / accel;
    const naiveV = v0 - accel * time;
    const realV = Math.max(0, naiveV);
    const hasHallucination = naiveV < 0;

    const pointsNaive: string[] = [];
    const pointsReal: string[] = [];
    const maxT = 10;
    const width = 320;
    const height = 130;
    const padX = 24;
    const padY = 16;
    const zeroY = height - 42;
    const scaleX = (width - padX * 2) / maxT;
    const scaleY = (zeroY - padY) / 30;

    for (let t = 0; t <= maxT; t += 0.5) {
      const x = padX + t * scaleX;
      const nv = v0 - accel * t;
      const rv = Math.max(0, nv);
      const yNaive = Math.min(height - 6, Math.max(8, zeroY - nv * scaleY));
      const yReal = Math.min(height - 6, Math.max(8, zeroY - rv * scaleY));
      pointsNaive.push(`${x.toFixed(1)},${yNaive.toFixed(1)}`);
      pointsReal.push(`${x.toFixed(1)},${yReal.toFixed(1)}`);
    }

    return {
      tStop: Number(tStop.toFixed(2)),
      naiveV: Number(naiveV.toFixed(1)),
      realV: Number(realV.toFixed(1)),
      hasHallucination,
      pointsNaive: pointsNaive.join(" "),
      pointsReal: pointsReal.join(" "),
      zeroY,
      padX,
      width,
      markerX: padX + time * scaleX,
    };
  }, [v0, accel, time]);

  return (
    <section className="rounded-xl border border-indigo-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-indigo-700">
          <SlidersHorizontal className="h-4 w-4" />
          <span>1 分钟交互实验 · 抓出 AI 刹车“倒车幻觉”</span>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700">
          模块 2 现场体验
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        拖动滑块调整初速度、减速度与观察时刻，对比“直接套用公式”和“加入物理截断条件”的结果差异。
      </p>

      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-3 rounded-lg bg-slate-50 p-4 lg:col-span-5">
          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">初速度 v₀</span>
              <span className="font-mono font-semibold text-slate-900">
                {v0} m/s
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={30}
              step={2}
              value={v0}
              onChange={(e) => setV0(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">刹车减速度 a</span>
              <span className="font-mono font-semibold text-slate-900">
                {accel} m/s²
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={8}
              step={1}
              value={accel}
              onChange={(e) => setAccel(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="font-medium text-slate-700">观察时刻 t</span>
              <span className="font-mono font-semibold text-slate-900">
                {time} s（停车时刻：{stats.tStop} s）
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>
        </div>

        {/* SVG Chart & Output Comparison */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
            <svg
              viewBox="0 0 320 130"
              className="h-32 w-full overflow-visible"
              aria-label="刹车速度时间对比曲线"
            >
              {/* Zero velocity axis */}
              <line
                x1={stats.padX}
                y1={stats.zeroY}
                x2={stats.width - 16}
                y2={stats.zeroY}
                stroke="#94A3B8"
                strokeWidth="1"
              />
              <text
                x={6}
                y={stats.zeroY + 3}
                fontSize="9"
                fill="#64748B"
                fontFamily="monospace"
              >
                0
              </text>

              {/* Current time marker */}
              <line
                x1={stats.markerX}
                y1={10}
                x2={stats.markerX}
                y2={122}
                stroke="#CBD5E1"
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />

              {/* Naive AI curve */}
              <polyline
                fill="none"
                stroke="#EF4444"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                points={stats.pointsNaive}
              />

              {/* Real physics curve */}
              <polyline
                fill="none"
                stroke="#4338CA"
                strokeWidth="2.4"
                points={stats.pointsReal}
              />
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div
              className={`rounded-lg border p-3 text-xs ${
                stats.hasHallucination
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                <span>直接套公式：v = {stats.naiveV} m/s</span>
              </div>
              <p className="mt-1 text-[11px] opacity-90">
                {stats.hasHallucination
                  ? "车辆早已停下，模型却算出负速度（倒着开），违背物理事实。"
                  : "当前处于刹车阶段，尚未越过停车临界时刻。"}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <div className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>确定性截断：v = {stats.realV} m/s</span>
              </div>
              <p className="mt-1 font-mono text-[11px]">
                np.maximum(v0 - a * t, 0.0)
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

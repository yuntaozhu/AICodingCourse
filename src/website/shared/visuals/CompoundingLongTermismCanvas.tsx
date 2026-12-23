import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Zap } from "lucide-react";

const MODEL_NAMES = [
  "M3 · Model v1.5",
  "M6 · Model v2.0",
  "M9 · Model v2.5",
  "M12 · Model v3.0",
  "M15 · Model v3.5",
  "M18 · Model v4.0",
  "M21 · Model v4.5",
  "M24 · Model v5.0",
  "M27 · Model v5.5",
  "M30 · Model v6.0",
  "M33 · Model v6.5",
  "M36 · Model v7.0",
];

function getEpochMilestone(month: number): string {
  if (month < 9) return "M3–M6：首轮模型换代，旧聊天话术开始失效，代码化边界完好继承";
  if (month < 18) return "M9–M15：控制面跨课题复用，每次断言拦截都在加固你的外部判断力";
  if (month < 27) return "M18–M24：算力翻倍跃升，追逐提示词的人仍在重头试错，秩序建造者已拉开代差";
  return "M27–M36：模型换代不再制造焦虑，每一次底层升级都成为既有秩序的放大器";
}

/**
 * 第五幕：36 个月模型换代与控制面复利模拟器
 * 以高冲击剪刀差看板与发光双曲线，直观对比“追逐话术反复归零”与“Coding Everything 指数复利”
 */
export default function CompoundingLongTermismCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [month, setMonth] = useState(36);
  const [playing, setPlaying] = useState(true);
  const [shockFlash, setShockFlash] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      queueMicrotask(() => setPlaying(false));
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setMonth((prev) => (prev >= 36 ? 3 : prev + 1));
    }, 190);
    return () => window.clearInterval(timer);
  }, [playing]);

  const progress = month / 36;
  const controlVal = Math.min(
    0.96,
    0.1 + Math.pow(progress, 1.65) * 0.72 + Math.floor(month / 3) * 0.012
  );
  const multiplier = (1 + controlVal * 11.8).toFixed(1);
  const reuseRate = Math.round(14 + progress * 72);
  const autoChecks = Math.round(4 + Math.pow(progress, 1.5) * 138);
  const contextNodes = Math.round(18 + Math.pow(progress, 1.4) * 402);
  const resetCount = Math.floor(month / 3);
  const currentEpochName =
    MODEL_NAMES[Math.max(0, Math.min(MODEL_NAMES.length - 1, Math.floor((month - 1) / 3)))];

  const triggerModelUpgrade = () => {
    setPlaying(false);
    setMonth((prev) => {
      const nextEpoch = Math.min(36, Math.floor(prev / 3) * 3 + 3);
      return nextEpoch === prev ? 3 : nextEpoch;
    });
    setShockFlash(true);
    window.setTimeout(() => setShockFlash(false), 450);
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const width = container.clientWidth || 800;
      const isNarrow = width < 520;
      const height = isNarrow ? 240 : 340;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const padL = isNarrow ? 22 : 44;
      const padR = isNarrow ? 18 : 36;
      const padT = isNarrow ? 24 : 32;
      const padB = isNarrow ? 36 : 44;
      const plotW = width - padL - padR;
      const plotH = height - padT - padB;

      ctx.fillStyle = shockFlash ? "#0a121c" : "#050507";
      ctx.fillRect(0, 0, width, height);

      // 背景水平刻度线
      ctx.strokeStyle = "rgba(255,255,255,0.055)";
      ctx.lineWidth = 1;
      for (let g = 1; g <= 4; g++) {
        const gy = padT + (g / 4) * plotH;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(width - padR, gy);
        ctx.stroke();
      }

      // 每 3 个月一道“新模型发布”竖向脉冲线
      for (let m = 3; m <= 36; m += 3) {
        const x = padL + (m / 36) * plotW;
        const passed = m <= month;
        const isCurrentEpoch = Math.abs(month - m) <= 1;
        ctx.strokeStyle = isCurrentEpoch
          ? "rgba(56, 189, 248, 0.78)"
          : passed
            ? "rgba(255,255,255,0.14)"
            : "rgba(255,255,255,0.05)";
        ctx.lineWidth = isCurrentEpoch ? 1.8 : 1;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, height - padB);
        ctx.stroke();
        ctx.setLineDash([]);

        if (!isNarrow || m % 6 === 0) {
          ctx.fillStyle = isCurrentEpoch
            ? "#38bdf8"
            : passed
              ? "rgba(255,255,255,0.48)"
              : "rgba(255,255,255,0.2)";
          ctx.font = "10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`M${m}`, x, height - 14);
        }
      }

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, height - padB);
      ctx.lineTo(width - padR, height - padB);
      ctx.stroke();

      const steps = Math.max(1, month * 4);

      // 曲线 B 渐变面积先铺底
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const curM = (s / (month * 4)) * month;
        const x = padL + (curM / 36) * plotW;
        const epochs = Math.floor(curM / 3);
        const val = Math.min(0.96, 0.1 + Math.pow(curM / 36, 1.65) * 0.72 + epochs * 0.012);
        const y = height - padB - val * plotH;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      const endX = padL + (month / 36) * plotW;
      ctx.lineTo(endX, height - padB);
      ctx.lineTo(padL, height - padB);
      ctx.closePath();
      const areaGrad = ctx.createLinearGradient(0, padT, 0, height - padB);
      areaGrad.addColorStop(0, "rgba(190, 242, 100, 0.24)");
      areaGrad.addColorStop(0.65, "rgba(56, 189, 248, 0.06)");
      areaGrad.addColorStop(1, "rgba(190, 242, 100, 0.0)");
      ctx.fillStyle = areaGrad;
      ctx.fill();

      // 曲线 A：追逐提示词（每 3 个月锯齿归零）
      ctx.strokeStyle = "#ff6b00";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const curM = (s / (month * 4)) * month;
        const x = padL + (curM / 36) * plotW;
        const cyclePos = curM % 3;
        const val = 0.08 + (cyclePos / 3) * 0.22;
        const y = height - padB - val * plotH;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 曲线 B：Coding Everything 控制面建造者（带辉光指数曲线）
      ctx.save();
      ctx.shadowColor = "rgba(190, 242, 100, 0.55)";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = "#bef264";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const curM = (s / (month * 4)) * month;
        const x = padL + (curM / 36) * plotW;
        const epochs = Math.floor(curM / 3);
        const val = Math.min(0.96, 0.1 + Math.pow(curM / 36, 1.65) * 0.72 + epochs * 0.012);
        const y = height - padB - val * plotH;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 换代节点跃迁光点
      for (let m = 3; m <= month; m += 3) {
        const mx = padL + (m / 36) * plotW;
        const mVal = Math.min(
          0.96,
          0.1 + Math.pow(m / 36, 1.65) * 0.72 + Math.floor(m / 3) * 0.012
        );
        const my = height - padB - mVal * plotH;
        ctx.fillStyle = "rgba(190, 242, 100, 0.42)";
        ctx.beginPath();
        ctx.arc(mx, my, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 终点剪刀差标尺线
      const curCycle = month % 3 === 0 ? 0.08 : 0.08 + ((month % 3) / 3) * 0.22;
      const promptEndY = height - padB - curCycle * plotH;
      const controlEndY = height - padB - controlVal * plotH;

      ctx.strokeStyle = "rgba(190, 242, 100, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(endX, controlEndY);
      ctx.lineTo(endX, promptEndY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#ff6b00";
      ctx.beginPath();
      ctx.arc(endX, promptEndY, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#bef264";
      ctx.beginPath();
      ctx.arc(endX, controlEndY, 6, 0, Math.PI * 2);
      ctx.fill();
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(container);
    return () => ro.disconnect();
  }, [month, controlVal, shockFlash]);

  return (
    <div className="w-full border-y border-white/12 bg-[#050507] py-8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6">
        {/* 顶部海报级剪刀差对比头 */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex flex-wrap items-baseline gap-6 sm:gap-10">
            <div>
              <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#bef264]">
                CODING EVERYTHING · 控制面建造者
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl text-[#bef264] tabular-nums leading-none">
                  ×{multiplier}
                </span>
                <span className="text-xs font-mono text-white/70">能力复利放大</span>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#ff8c38]">
                PROMPT CHASER · 追逐话术技巧
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl text-[#ff6b00] tabular-nums leading-none">
                  {resetCount} 次
                </span>
                <span className="text-xs font-mono text-white/55">换代归零返工</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-mono text-sky-300 px-2.5 py-1 rounded-full border border-sky-400/25 bg-sky-400/10">
              {currentEpochName}
            </span>
            <button
              type="button"
              onClick={triggerModelUpgrade}
              className="liquid-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono text-[#bef264] hover:border-[#bef264]/50 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>推进下一代模型</span>
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="liquid-glass-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono text-white/90 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? "暂停" : "自动推演"}</span>
            </button>
          </div>
        </div>

        <div ref={containerRef} className="w-full h-[240px] sm:h-[340px]">
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label="36个月模型换代与控制面复利对比曲线"
          />
        </div>

        {/* 三项复利驱动指标 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 border-t border-white/10 pt-5">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-white/45">01 规则跨课题复用率</div>
            <div className="font-[family-name:var(--font-display)] text-3xl tracking-wider text-[#bef264] tabular-nums">
              {reuseRate}%
            </div>
            <div className="text-xs text-white/65">新课题直接继承旧边界，告别重复调教话术</div>
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-white/45">02 自动拦截越界次数</div>
            <div className="font-[family-name:var(--font-display)] text-3xl tracking-wider text-sky-300 tabular-nums">
              {autoChecks} 次
            </div>
            <div className="text-xs text-white/65">每次模型升级或改写，既有断言自动守门</div>
          </div>
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-white/45">03 可继承外脑节点数</div>
            <div className="font-[family-name:var(--font-display)] text-3xl tracking-wider text-white tabular-nums">
              {contextNodes} 条
            </div>
            <div className="text-xs text-white/65">底座算力越强，对结构化知识库的调用越深</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-sky-300/90">{getEpochMilestone(month)}</div>
          <div className="flex items-center gap-3 sm:w-64">
            <span className="text-[11px] font-mono text-white/50 shrink-0">第 {month} 月</span>
            <input
              type="range"
              min={3}
              max={36}
              value={month}
              onChange={(e) => {
                setPlaying(false);
                setMonth(Number(e.target.value));
              }}
              aria-label="拖动查看第3至36个月复利变化"
              className="w-full accent-[#bef264] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

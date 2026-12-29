import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideColumns from "@/components/slides/common/SlideColumns";
import { SlideBarChart } from "@/components/slides/common/SlideVisuals";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P2c() {
  return (
    <Slide
      backgroundColor="#040711"
      notes="通过两个跨领域实战案例，让非技术背景与数理/研发背景的学习者直观看到：4 格控制面蓝图不是写死在某一行业，而是通用的问题求解架构。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div>
          <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-wider`}>
            第 2 幕详拆 · 跨领域通用控制面
          </div>
          <h2 className={`${slideType.title} text-white`}>
            同一套 4 格蓝图：<span className="text-gemini-purple">GEO 质检</span> vs{" "}
            <span className="text-emerald-400">数理敏感性建模</span>
          </h2>
        </div>

        <SlideColumns>
          {/* Case A: Enterprise GEO Fact Auditor */}
          <div className={`${slideLayout.card} border-violet-400/35 flex flex-col justify-between gap-3`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-violet-300">
                  案例 A · 商业与企业知识库
                </span>
                <span className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[11px] font-mono">
                  20 份手册 · 30 秒扫描
                </span>
              </div>
              <h3 className={`${slideType.cardTitle} text-white`}>企业 GEO 事实质检台</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                把官网白皮书、价格表与资质公告存成带 <code className="text-cyan-300">sourceUrl</code> 的 Markdown 事实卡，用确定性脚本逐条核对参数与有效期。
              </p>
            </div>

            <SlideBarChart
              title="质检输出示例（20 份对外文档扫描）"
              maxValue={20}
              items={[
                {
                  label: "口径一致且带来源引用",
                  value: 15,
                  displayValue: "15 份通过",
                  accent: "emerald",
                },
                {
                  label: "价格/参数跨页冲突（待人工拍板）",
                  value: 3,
                  displayValue: "3 处冲突",
                  accent: "amber",
                },
                {
                  label: "过期公告未标注 Tombstone（已拦截）",
                  value: 2,
                  displayValue: "2 份阻断",
                  accent: "rose",
                },
              ]}
            />
          </div>

          {/* Case B: Mathematical Sensitivity Modeling */}
          <div className={`${slideLayout.card} border-emerald-400/35 flex flex-col justify-between gap-3`}>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-emerald-300">
                  案例 B · 数理建模与策略决策
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 text-[11px] font-mono">
                  100 组参数网格扫描
                </span>
              </div>
              <h3 className={`${slideType.cardTitle} text-white`}>敏感性分析与边界曲线沙盒</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                人只负责定假设与目标函数，由确定性脚本跑完 100 组参数组合，杜绝让大模型“心算估算”。
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                <span>参数敏感性边界曲线（确定性脚本输出）</span>
                <span className="text-emerald-300">临界阈值 λ* = 0.62</span>
              </div>
              <svg
                viewBox="0 0 360 130"
                className="w-full h-32 block"
                role="img"
                aria-label="参数敏感性边界曲线图"
              >
                <defs>
                  <linearGradient id="m1-sens-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#34d399" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Grid */}
                <line x1="36" y1="16" x2="36" y2="106" stroke="#334155" strokeWidth="1" />
                <line x1="36" y1="106" x2="342" y2="106" stroke="#334155" strokeWidth="1" />
                <line x1="36" y1="60" x2="342" y2="60" stroke="#1e293b" strokeDasharray="3 3" />
                {/* Safe zone area */}
                <path
                  d="M36,96 Q110,92 175,62 T338,24 L338,106 L36,106 Z"
                  fill="url(#m1-sens-fill)"
                />
                {/* Curve */}
                <path
                  d="M36,96 Q110,92 175,62 T338,24"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                />
                {/* Threshold vertical marker */}
                <line x1="210" y1="16" x2="210" y2="106" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx="210" cy="48" r="4.5" fill="#fbbf24" />
                <text x="218" y="42" fill="#fde68a" fontSize="10" fontFamily="monospace">
                  拐点 λ*=0.62
                </text>
                <text x="42" y="120" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  0.1
                </text>
                <text x="200" y="120" fill="#fbbf24" fontSize="10" fontFamily="monospace">
                  0.62
                </text>
                <text x="322" y="120" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  1.0
                </text>
              </svg>
            </div>
          </div>
        </SlideColumns>
      </SlideShell>
    </Slide>
  );
}


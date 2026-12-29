import { useState } from "react";
import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideType } from "@/components/slides/slideTypography";

const TASKS = [
  { id: "route", label: "工单按关键词分派", x: 24, y: 58, verdict: "用固定 Workflow（if/else）", tone: "text-emerald-300" },
  { id: "draft", label: "商业合同条款起草", x: 74, y: 58, verdict: "用 Agent + 人工审阅草稿", tone: "text-amber-300" },
  { id: "pay", label: "大额付款与交易指令", x: 86, y: 20, verdict: "Agent 准备参数 + 强制 HITL 拍板", tone: "text-rose-300" },
] as const;

/**
 * M11 新增可视化页：确定性 × 风险二维象限图，点击任务看该用 Workflow 还是 Agent。
 */
export default function QuadrantSlide() {
  const [picked, setPicked] = useState<string>("draft");
  const cur = TASKS.find((t) => t.id === picked) ?? TASKS[1];

  return (
    <Slide backgroundColor="#020205" notes="M11 新增图 1：点击三类任务，看它们在风险 × 不确定性象限里的位置。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m11" activeEntityId="workflow_vs_agent" />
        <div className={`${slideType.eyebrow} font-mono text-cyan-300 tracking-[0.2em]`}>
          M11 图解 · 工作流还是 Agent
        </div>
        <h2 className={slideType.title}>先看确定性与风险，再决定要不要上 Agent</h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            {TASKS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPicked(t.id)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left cursor-pointer ${
                  picked === t.id ? "border-cyan-400/70 bg-cyan-500/15" : "border-white/15 bg-white/[0.04]"
                }`}
              >
                <div className="text-sm font-bold text-white">{t.label}</div>
                <div className={`text-xs mt-0.5 ${t.tone}`}>{t.verdict}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 rounded-xl border border-white/15 bg-[#060913] p-3">
            <svg viewBox="0 0 420 220" className="w-full h-auto" role="img" aria-label="Workflow vs Agent 象限图">
              <rect x="30" y="16" width="370" height="175" fill="rgba(255,255,255,0.02)" stroke="#334155" />
              <line x1="215" y1="16" x2="215" y2="191" stroke="#334155" strokeDasharray="4 4" />
              <line x1="30" y1="104" x2="400" y2="104" stroke="#334155" strokeDasharray="4 4" />
              <text x="120" y="34" textAnchor="middle" fill="#34d399" fontSize="11">低风险 · 固定 Workflow</text>
              <text x="310" y="34" textAnchor="middle" fill="#fbbf24" fontSize="11">低风险 · Agent 探索</text>
              <text x="310" y="182" textAnchor="middle" fill="#fb7185" fontSize="11">高风险 · 必须 HITL 拍板</text>
              {TASKS.map((t) => {
                const cx = 30 + (t.x / 100) * 370;
                const cy = 191 - (t.y / 100) * 175;
                const active = t.id === cur.id;
                return (
                  <g key={t.id}>
                    <circle cx={cx} cy={cy} r={active ? 10 : 6} fill={active ? "#22d3ee" : "#64748b"} />
                    <text x={cx} y={cy - 13} textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight={active ? 700 : 400}>
                      {t.label}
                    </text>
                  </g>
                );
              })}
              <text x="215" y="210" textAnchor="middle" fill="#94a3b8" fontSize="10">输入不确定性 / 复杂度 →</text>
            </svg>
          </div>
        </div>
      </SlideShell>
    </Slide>
  );
}

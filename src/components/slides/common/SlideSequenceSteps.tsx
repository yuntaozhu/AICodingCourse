import { useState } from "react";
import { motion } from "motion/react";

export interface SequenceMessage {
  from: number;
  to: number;
  label: string;
  /** danger 表示出问题的那一步，用红色标出 */
  tone?: "normal" | "danger" | "good";
  note?: string;
}

interface SlideSequenceStepsProps {
  title: string;
  actors: string[];
  messages: SequenceMessage[];
  className?: string;
}

const TONE_COLOR = { normal: "#38bdf8", danger: "#fb7185", good: "#34d399" } as const;

/**
 * 分步时序图：横向排列参与方，逐条点亮消息箭头，讲清请求在浏览器、接口、数据库、Agent 之间怎么走。
 */
export default function SlideSequenceSteps({ title, actors, messages, className = "" }: SlideSequenceStepsProps) {
  const [step, setStep] = useState(messages.length);
  const width = 560;
  const rowH = 30;
  const top = 34;
  const height = top + messages.length * rowH + 14;
  const colX = (i: number) => 50 + (i * (width - 100)) / Math.max(1, actors.length - 1);
  const current = messages[step - 1];

  return (
    <div className={`rounded-xl border border-white/15 bg-[#060913] p-3 space-y-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-mono font-semibold text-sky-300">{title}</div>
        <div className="flex items-center gap-1.5 text-[11px]">
          <button
            type="button"
            className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-slate-200 cursor-pointer disabled:opacity-40"
            disabled={step <= 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            上一步
          </button>
          <span className="font-mono text-slate-400">
            {step}/{messages.length}
          </span>
          <button
            type="button"
            className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-sky-200 cursor-pointer disabled:opacity-40"
            disabled={step >= messages.length}
            onClick={() => setStep((s) => Math.min(messages.length, s + 1))}
          >
            下一步
          </button>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label={title}>
        {actors.map((a, i) => (
          <g key={a}>
            <rect x={colX(i) - 46} y={4} width={92} height={22} rx={6} fill="rgba(148,163,184,0.12)" stroke="#475569" />
            <text x={colX(i)} y={19} textAnchor="middle" fill="#e2e8f0" fontSize={11} fontWeight={700}>
              {a}
            </text>
            <line x1={colX(i)} y1={26} x2={colX(i)} y2={height - 4} stroke="#334155" strokeDasharray="3 4" />
          </g>
        ))}
        {messages.map((m, i) => {
          if (i >= step) return null;
          const y = top + i * rowH + 12;
          const x1 = colX(m.from);
          const x2 = colX(m.to);
          const color = TONE_COLOR[m.tone ?? "normal"];
          const dir = x2 >= x1 ? 1 : -1;
          return (
            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              <line x1={x1} y1={y} x2={x2 - dir * 6} y2={y} stroke={color} strokeWidth={i === step - 1 ? 2.4 : 1.6} />
              <polygon points={`${x2},${y} ${x2 - dir * 8},${y - 4} ${x2 - dir * 8},${y + 4}`} fill={color} />
              <text x={(x1 + x2) / 2} y={y - 5} textAnchor="middle" fill={color} fontSize={10.5}>
                {`${i + 1}. ${m.label}`}
              </text>
            </motion.g>
          );
        })}
      </svg>
      <div className="min-h-[1.5rem] text-xs text-slate-300">
        {current?.note ? (
          <span className={current.tone === "danger" ? "text-rose-300" : current.tone === "good" ? "text-emerald-300" : ""}>
            第 {step} 步：{current.note}
          </span>
        ) : (
          <span className="text-slate-500">点击“下一步”逐条查看</span>
        )}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import {
  HANDOFF_GATES,
  philosophyNotes,
  type HandoffGateId,
} from "@/components/slides/common/codingEverythingChecklist";
import { slideLayout, slideType } from "@/components/slides/slideTypography";
import {
  getSourceKbHighlights,
  sourceKbLinksPath,
} from "@/data/moduleSourceKbHighlights";

export interface NarrativeAnchorSlideProps {
  eyebrow: string;
  title: string;
  lead?: string;
  bullets?: string[];
  callout?: string;
  calloutTone?: "default" | "warn" | "good" | "danger";
  compare?: { leftTitle: string; leftBody: string; rightTitle: string; rightBody: string };
  footer?: string;
  gates: HandoffGateId[];
  verifyHint: string;
  humanDecide?: string;
  backgroundColor?: string;
  notesExtra?: string;
  /** 若传入 M1 / m1 / M13-Gov，页脚展示源知识库精选条目 */
  sourceKbModuleCode?: string;
  /** 可选嵌入式可视化组件（流程图、分层架构、柱状图等） */
  visual?: ReactNode;
}

/**
 * 高信噪叙事页：Hook / Principle / Contract / Reverse 共用壳。
 */
export default function NarrativeAnchorSlide({
  eyebrow,
  title,
  lead,
  bullets,
  callout,
  calloutTone = "default",
  compare,
  footer,
  gates,
  verifyHint,
  humanDecide,
  backgroundColor = "#040711",
  notesExtra,
  sourceKbModuleCode,
  visual,
}: NarrativeAnchorSlideProps) {
  const calloutClass =
    calloutTone === "warn"
      ? slideLayout.calloutWarn
      : calloutTone === "good"
        ? slideLayout.calloutGood
        : calloutTone === "danger"
          ? slideLayout.calloutDanger
          : slideLayout.callout;

  const gateLine = gates
    .map((g) => HANDOFF_GATES.find((x) => x.id === g)?.label ?? g)
    .join(" · ");

  const kbHighlights = sourceKbModuleCode
    ? getSourceKbHighlights(sourceKbModuleCode).slice(0, 2)
    : [];
  const kbPath = sourceKbModuleCode ? sourceKbLinksPath(sourceKbModuleCode) : null;
  const kbNotes =
    kbPath && kbHighlights.length > 0
      ? ` 源知识库 ${kbPath}：${kbHighlights.map((h) => h.title).join("；")}。`
      : kbPath
        ? ` 源知识库 ${kbPath}。`
        : "";

  return (
    <Slide
      backgroundColor={backgroundColor}
      notes={`${philosophyNotes({ gates, verifyHint, humanDecide })}${notesExtra ? ` ${notesExtra}` : ""}${kbNotes}`}
    >
      <SlideShell className="max-w-6xl mx-auto justify-start gap-2">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan`}>{eyebrow}</div>
        <h2 className={`${slideType.title} text-white`}>{title}</h2>
        {lead ? <p className={`${slideType.body} text-slate-200 mb-3`}>{lead}</p> : null}

        {compare ? (
          <div className={`${slideLayout.compare} mb-3`}>
            <div className={slideLayout.card}>
              <h3 className={`${slideType.cardTitle} text-rose-300`}>{compare.leftTitle}</h3>
              <p className={`${slideType.body} mb-0`}>{compare.leftBody}</p>
            </div>
            <div className={slideLayout.card}>
              <h3 className={`${slideType.cardTitle} text-emerald-300`}>{compare.rightTitle}</h3>
              <p className={`${slideType.body} mb-0`}>{compare.rightBody}</p>
            </div>
          </div>
        ) : null}

        {bullets && bullets.length > 0 ? (
          <ul className={`${slideLayout.stack} gap-2 mb-3`}>
            {bullets.map((b) => (
              <li key={b} className={`${slideType.body} text-slate-200 flex gap-2`}>
                <span className="text-gemini-cyan shrink-0">·</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {visual ? <div className="mb-2">{visual}</div> : null}

        {callout ? (
          <div className={`${calloutClass} mb-2`}>
            <p className={`${slideType.body} text-slate-200 mb-0`}>{callout}</p>
          </div>
        ) : null}

        {kbPath ? (
          <div className={`${slideLayout.callout} mb-2 py-2`}>
            <p className={`${slideType.meta} font-mono text-emerald-300 mb-1`}>源知识库 · {kbPath}</p>
            {kbHighlights.map((h) => (
              <p key={h.id} className={`${slideType.meta} text-slate-300 mb-0 truncate`}>
                {h.kind} · {h.title}
                {h.localPath ? ` → ${h.localPath}` : "（外链）"}
              </p>
            ))}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3 mt-auto pt-2">
          <span className={`${slideType.meta} font-mono text-slate-400`}>{gateLine}</span>
          {footer ? (
            <span className={`${slideType.meta} font-mono text-gemini-cyan shrink-0`}>{footer}</span>
          ) : (
            <span className={`${slideType.meta} font-mono text-slate-500 shrink-0`}>验真：{verifyHint}</span>
          )}
        </div>
      </SlideShell>
    </Slide>
  );
}

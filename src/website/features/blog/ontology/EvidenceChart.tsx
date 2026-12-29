import { useEffect, useMemo, useRef, useState } from "react";
import * as Plot from "@observablehq/plot";
import { BarChart3, HelpCircle } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

interface EvidenceChartProps {
  ontology: KnowledgeOntology;
}

/**
 * 实证指标对比：仅当本体包含真实基准数据时渲染，副标题强制前置一句话白话结论。
 */
export default function EvidenceChart({ ontology }: EvidenceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { setSelectedEntityId, setFocusedEntityIds } = useOntologyStore();
  const [guessState, setGuessState] = useState<{
    slug: string;
    revealed: boolean;
    guessedValue: number | null;
  }>({ slug: ontology.slug, revealed: false, guessedValue: null });

  const revealed = guessState.slug === ontology.slug && guessState.revealed;
  const guessedValue = guessState.slug === ontology.slug ? guessState.guessedValue : null;
  const setRevealed = (v: boolean) =>
    setGuessState((prev) => ({
      slug: ontology.slug,
      revealed: v,
      guessedValue: prev.slug === ontology.slug ? prev.guessedValue : null,
    }));
  const setGuessedValue = (v: number | null) =>
    setGuessState((prev) => ({
      slug: ontology.slug,
      revealed: prev.slug === ontology.slug ? prev.revealed : false,
      guessedValue: v,
    }));

  const evidenceWithMetrics = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "evidence" && e.metrics && e.metrics.length > 0
      ),
    [ontology.entities]
  );

  const primaryEvidence = evidenceWithMetrics[0] ?? null;

  const flatData = useMemo(
    () =>
      evidenceWithMetrics.flatMap((entity) =>
        (entity.metrics || []).map((m) => ({
          entityId: entity.id,
          entityLabel: entity.label,
          label: m.label,
          value: m.value,
          unit: m.unit || "",
        }))
      ),
    [evidenceWithMetrics]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || flatData.length === 0 || (!revealed && flatData.length >= 2)) return;

    const plot = Plot.plot({
      marginLeft: 150,
      marginRight: 44,
      height: Math.max(180, flatData.length * 38 + 46),
      style: {
        background: "transparent",
        fontSize: "12px",
        color: "#334155",
      },
      x: { grid: true, label: null },
      y: { label: null },
      marks: [
        Plot.barX(flatData, {
          x: "value",
          y: "label",
          fill: "#0284c7",
          rx: 4,
          tip: true,
        }),
        Plot.text(flatData, {
          x: "value",
          y: "label",
          text: (d) => `${d.value}${d.unit}`,
          dx: 6,
          textAnchor: "start",
          fill: "#0f172a",
          fontSize: 11,
        }),
      ],
    });

    el.innerHTML = "";
    el.appendChild(plot);

    return () => {
      plot.remove();
    };
  }, [flatData, revealed]);

  if (!primaryEvidence || flatData.length === 0) {
    return null;
  }

  const targetMetric = flatData[flatData.length - 1];
  const minVal = Math.min(...flatData.map((d) => d.value), 0);
  const maxVal = Math.max(...flatData.map((d) => d.value), 100);
  const sliderVal = guessedValue ?? Math.round((minVal + maxVal) / 2);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {primaryEvidence.label}
            </h4>
            {revealed || flatData.length < 2 ? (
              <p className="mt-0.5 text-xs font-medium text-slate-700">
                {primaryEvidence.takeaway || primaryEvidence.summary}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-500">
                先用 2 秒直觉猜一下实测结果，再对照真实数据
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedEntityId(primaryEvidence.id);
            setFocusedEntityIds([primaryEvidence.id]);
          }}
          className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
        >
          在图谱中定位
        </button>
      </div>

      {!revealed && flatData.length >= 2 && targetMetric ? (
        <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50/50 p-4 space-y-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-sky-950">
            <HelpCircle className="h-4 w-4 text-sky-600" />
            <span>
              你猜「{targetMetric.label}」的实测数值大概是多少？
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={minVal}
              max={maxVal}
              value={sliderVal}
              onChange={(e) => setGuessedValue(Number(e.target.value))}
              className="flex-1 accent-sky-600 cursor-pointer"
            />
            <span className="w-20 text-right font-mono font-bold text-sky-800">
              {sliderVal}{targetMetric.unit}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setGuessedValue(sliderVal);
                setRevealed(true);
              }}
              className="rounded-lg bg-sky-700 px-3 py-1.5 font-semibold text-white hover:bg-sky-800 cursor-pointer"
            >
              提交直觉并看实测数据
            </button>
            <button
              type="button"
              onClick={() => {
                setGuessedValue(null);
                setRevealed(true);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              直接看结果
            </button>
          </div>
        </div>
      ) : (
        <>
          {guessedValue !== null && targetMetric && (
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs text-sky-950">
              你的直觉预判：<strong className="font-mono">{guessedValue}{targetMetric.unit}</strong>
              {" vs "}
              真实实测：<strong className="font-mono text-emerald-700">{targetMetric.value}{targetMetric.unit}</strong>
              {Math.abs(guessedValue - targetMetric.value) > 10 && (
                <span className="ml-2 text-slate-600">
                  （落差 {Math.abs(guessedValue - targetMetric.value)}{targetMetric.unit}，这正是反直觉的关键所在）
                </span>
              )}
            </div>
          )}
          <div ref={containerRef} className="w-full overflow-x-auto" />
        </>
      )}

      {primaryEvidence.metricsSource && (
        <div className="border-t border-slate-100 pt-2 text-[11px] text-slate-500">
          数据来源：{primaryEvidence.metricsSource}
        </div>
      )}
    </div>
  );
}

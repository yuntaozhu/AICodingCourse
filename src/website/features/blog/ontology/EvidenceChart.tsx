import { useEffect, useMemo, useRef } from "react";
import * as Plot from "@observablehq/plot";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

interface EvidenceChartProps {
  ontology: KnowledgeOntology;
}

/**
 * 基于 @observablehq/plot 的实证数据图表：自动渲染含 metrics 的 evidence 节点，点击数据项联动高亮对应节点。
 */
export default function EvidenceChart({ ontology }: EvidenceChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { setSelectedEntityId, setFocusedEntityIds } = useOntologyStore();

  const evidenceWithMetrics = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "evidence" && e.metrics && e.metrics.length > 0
      ),
    [ontology.entities]
  );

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
    if (!el || flatData.length === 0) return;

    const plot = Plot.plot({
      marginLeft: 140,
      marginRight: 36,
      height: Math.max(200, flatData.length * 36 + 50),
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
  }, [flatData]);

  if (evidenceWithMetrics.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">实证指标对比</h4>
          <p className="text-xs text-slate-500">
            数据直接来自本体中的实证节点（点击下方标签可在图谱中定位）
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {evidenceWithMetrics.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => {
                setSelectedEntityId(ev.id);
                setFocusedEntityIds([ev.id]);
              }}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              {ev.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="w-full overflow-x-auto" />
    </div>
  );
}

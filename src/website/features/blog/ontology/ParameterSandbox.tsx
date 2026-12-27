import { useMemo } from "react";
import { Coordinates, Mafs, Plot, Point, Theme } from "mafs";
import "mafs/core.css";
import { AlertTriangle, CheckCircle2, Coins, SlidersHorizontal, Wrench } from "lucide-react";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

function evaluateParameterResponse(
  value: number,
  spec: NonNullable<OntologyEntity["parameterSpec"]>
): number {
  const span = Math.max(1e-6, spec.max - spec.min);
  const u = Math.min(1, Math.max(0, (value - spec.min) / span));
  const knee = Math.min(0.85, Math.max(0.15, (spec.defaultValue - spec.min) / span));
  const dist = u - knee;
  return Math.round(Math.max(12, Math.min(98, 92 * Math.exp(-3.4 * dist * dist))));
}

interface ParameterSandboxProps {
  ontology: KnowledgeOntology;
}

/**
 * 工程参数对照卡：优先展示分档「真实工程后果四元组」，仅在明确声明 formulaSource 时才绘制浅色坐标系。
 */
export default function ParameterSandbox({ ontology }: ParameterSandboxProps) {
  const {
    parameterValues,
    setParameterValue,
    setFocusedEntityIds,
    setSelectedEntityId,
  } = useOntologyStore();

  const paramEntities = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "parameter" && Boolean(e.parameterSpec)
      ),
    [ontology.entities]
  );

  const primaryParam = paramEntities[0] ?? null;
  if (!primaryParam || !primaryParam.parameterSpec) {
    return null;
  }

  const spec = primaryParam.parameterSpec;
  const tiers = spec.tiers ?? [];
  const hasFormula = Boolean(spec.formulaSource?.trim());

  if (tiers.length === 0 && !hasFormula) {
    return null;
  }

  const currentVal = parameterValues[primaryParam.id] ?? spec.defaultValue;
  const activeTier =
    tiers.find((t) => t.value === currentVal) ??
    tiers.find((t) => t.isRecommended) ??
    tiers[0] ??
    null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <SlidersHorizontal className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {primaryParam.label}：设成多少最划算？
            </h4>
            <p className="mt-0.5 text-xs text-slate-600">
              {primaryParam.summary}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedEntityId(primaryParam.id);
            setFocusedEntityIds([primaryParam.id]);
          }}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
        >
          在图谱中定位
        </button>
      </div>

      {/* 分档真实后果对照卡 */}
      {tiers.length > 0 && activeTier && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {tiers.map((tier) => {
              const isSelected = activeTier.value === tier.value;
              return (
                <button
                  key={tier.label}
                  type="button"
                  onClick={() => {
                    setParameterValue(primaryParam.id, tier.value);
                    setFocusedEntityIds([primaryParam.id]);
                  }}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? tier.isRecommended
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">能搞定啥</div>
                <p className="mt-0.5 text-slate-600 leading-relaxed">{activeTier.worksFor}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Coins className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">时间与花销</div>
                <p className="mt-0.5 text-slate-600 leading-relaxed">{activeTier.cost}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">翻车风险</div>
                <p className="mt-0.5 text-slate-600 leading-relaxed">{activeTier.risk}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Wrench className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">此时人该干嘛</div>
                <p className="mt-0.5 text-slate-600 leading-relaxed">{activeTier.action}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 仅当文章明确给出公式来源时才渲染数学曲线 */}
      {hasFormula && (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
          <div className="border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
            公式来源：{spec.formulaSource}
          </div>
          <Mafs
            height={210}
            viewBox={{ x: [0, 10], y: [0, 5.2] }}
            pan={false}
            zoom={false}
          >
            <Coordinates.Cartesian
              xAxis={{
                lines: 2,
                labels: (x) =>
                  `${Math.round(spec.min + (x / 10) * Math.max(1e-6, spec.max - spec.min))}`,
              }}
              yAxis={{ lines: 1, labels: (y) => `${Math.round((y / 5) * 100)}%` }}
            />
            <Plot.OfX
              color={Theme.blue}
              y={(x) => {
                const rawV =
                  spec.min + (x / 10) * Math.max(1e-6, spec.max - spec.min);
                return (evaluateParameterResponse(rawV, spec) / 100) * 5;
              }}
            />
            <Point
              x={
                ((currentVal - spec.min) / Math.max(1e-6, spec.max - spec.min)) *
                10
              }
              y={(evaluateParameterResponse(currentVal, spec) / 100) * 5}
              color={Theme.orange}
            />
          </Mafs>
        </div>
      )}
    </div>
  );
}

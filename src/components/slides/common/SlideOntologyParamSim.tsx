import { useEffect, useMemo, useState } from "react";
import { Coordinates, Mafs, Plot, Point } from "mafs";
import "mafs/core.css";
import { SlidersHorizontal } from "lucide-react";
import { loadModuleOntology } from "@/data/ontology/loader";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";

interface SlideOntologyParamSimProps {
  moduleId: string;
  entityId?: string;
  className?: string;
}

/**
 * 复用 Mafs 数学仿真库，直接把模块本体中的 parameterSpec 渲染为收益 vs 失控风险双曲线图。
 */
export default function SlideOntologyParamSim({
  moduleId,
  entityId,
  className = "",
}: SlideOntologyParamSimProps) {
  const [ontology, setOntology] = useState<KnowledgeOntology | null>(null);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadModuleOntology(moduleId)
      .then((ont) => {
        if (cancelled || !ont) return;
        setOntology(ont);
        const target =
          ont.entities.find((e) => (entityId ? e.id === entityId : Boolean(e.parameterSpec))) ??
          null;
        if (target?.parameterSpec) {
          setSelectedValue(target.parameterSpec.defaultValue);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [moduleId, entityId]);

  const paramEntity: OntologyEntity | undefined = useMemo(() => {
    if (!ontology) return undefined;
    return (
      ontology.entities.find((e) => (entityId ? e.id === entityId : Boolean(e.parameterSpec))) ??
      ontology.entities.find((e) => Boolean(e.parameterSpec))
    );
  }, [ontology, entityId]);

  if (!paramEntity?.parameterSpec) return null;
  const spec = paramEntity.parameterSpec;
  const current = selectedValue ?? spec.defaultValue;
  const span = Math.max(1, spec.max - spec.min);
  const normX = (v: number) => ((v - spec.min) / span) * 10; // map to [0, 10] in Mafs
  const activeTier =
    spec.tiers?.reduce((best, t) =>
      Math.abs(t.value - current) < Math.abs(best.value - current) ? t : best
    ) ?? spec.tiers?.[0];

  const recTier = spec.tiers?.find((t) => t.isRecommended) ?? spec.tiers?.[0];
  const recX = recTier ? normX(recTier.value) : 3.5;

  // 收益随参数上升趋于饱和，失控/返工风险呈指数攀升
  const benefitFn = (x: number) => 4.2 * (1 - Math.exp(-0.55 * Math.max(0, x)));
  const riskFn = (x: number) => 0.14 * Math.exp(0.36 * Math.max(0, x));
  const curX = normX(current);

  return (
    <div
      className={`rounded-xl border border-cyan-500/30 bg-slate-950/90 p-3.5 space-y-2.5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-cyan-300">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            {paramEntity.label}：{current}
            {spec.unit}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {spec.tiers?.map((tier) => {
            const active = activeTier?.label === tier.label;
            return (
              <button
                key={tier.label}
                type="button"
                onClick={() => setSelectedValue(tier.value)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                  active
                    ? "bg-cyan-500 text-slate-950 border-cyan-400 font-bold"
                    : "bg-white/[0.04] text-slate-300 border-white/15 hover:bg-white/[0.1]"
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-7 rounded-lg overflow-hidden border border-white/10 bg-[#05070F]">
          <Mafs
            height={175}
            viewBox={{ x: [-0.5, 10.5], y: [-0.5, 5] }}
            preserveAspectRatio={false}
            pan={false}
            zoom={false}
          >
            {/* 横轴是归一化后的 0–10 坐标，不显示刻度数字，避免与真实参数值混淆；真实取值见下方滑块。 */}
            <Coordinates.Cartesian
              xAxis={{ lines: 1, labels: false }}
              yAxis={{ lines: 1, labels: false }}
            />
            <Plot.OfX y={benefitFn} color="#34d399" weight={2.5} />
            <Plot.OfX y={riskFn} color="#fb7185" weight={2.5} />
            <Point x={recX} y={benefitFn(recX)} color="#22d3ee" />
            <Point x={curX} y={benefitFn(curX)} color="#34d399" />
            <Point x={curX} y={riskFn(curX)} color="#fb7185" />
          </Mafs>
          <div className="flex items-center justify-between px-3 py-1 text-[10px] font-mono text-slate-400 border-t border-white/10">
            <span className="text-emerald-300">● 绿色曲线：有效收益</span>
            <span className="text-rose-300">● 红色曲线：返工/作弊风险</span>
            <span className="text-cyan-300">● 蓝点：推荐甜点区</span>
          </div>
        </div>

        {activeTier && (
          <div className="md:col-span-5 space-y-1.5 text-xs">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5">
              <div className="text-[10px] font-mono text-cyan-300">适用场景</div>
              <div className="text-slate-100 mt-0.5">{activeTier.worksFor}</div>
            </div>
            <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 p-2.5">
              <div className="text-[10px] font-mono text-rose-300">风险评估</div>
              <div className="text-slate-200 mt-0.5">{activeTier.risk}</div>
            </div>
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/20 p-2.5">
              <div className="text-[10px] font-mono text-emerald-300">工程动作</div>
              <div className="text-slate-200 mt-0.5">{activeTier.action}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

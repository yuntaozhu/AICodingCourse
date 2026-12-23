import { useEffect, useMemo, useRef } from "react";
import * as Slider from "@radix-ui/react-slider";
import { Coordinates, Mafs, Plot, Point, Theme } from "mafs";
import "mafs/core.css";
import rough from "roughjs";
import { SlidersHorizontal } from "lucide-react";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

interface RoughSketchPillProps {
  label: string;
}

/** 用 roughjs 绘制手绘草图风格徽章，在视觉上区分“推演/假设曲线”与“确定性事实” */
function RoughSketchPill({ label }: RoughSketchPillProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    const rect = rc.rectangle(2, 2, 132, 24, {
      roughness: 1.4,
      stroke: "#d97706",
      strokeWidth: 1.3,
      fill: "rgba(251, 191, 36, 0.14)",
      fillStyle: "hachure",
      hachureGap: 5,
    });
    svg.appendChild(rect);
  }, []);

  return (
    <div className="relative inline-flex items-center justify-center w-[136px] h-[28px] shrink-0">
      <svg
        ref={svgRef}
        viewBox="0 0 136 28"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />
      <span className="relative text-[11px] font-semibold text-amber-800">
        {label}
      </span>
    </div>
  );
}

/** 计算给定参数在 [min, max] 范围内的系统净收益响应（0–100），突出边际拐点 */
function evaluateParameterResponse(
  value: number,
  spec: NonNullable<OntologyEntity["parameterSpec"]>
): number {
  const span = Math.max(1e-6, spec.max - spec.min);
  const u = Math.min(1, Math.max(0, (value - spec.min) / span));
  const knee = Math.min(0.85, Math.max(0.15, (spec.defaultValue - spec.min) / span));
  // 在 knee 处达到最高净收益，超过 knee 后由于噪音/成本/延迟上升出现边际回落
  const dist = u - knee;
  const gain = 92 * Math.exp(-3.4 * dist * dist);
  return Math.round(Math.max(12, Math.min(98, gain)));
}

interface ParameterSandboxProps {
  ontology: KnowledgeOntology;
}

/**
 * 参数推演沙盒（Explorable Explanations）：基于 Radix Slider + Mafs 实时重绘非线性拐点曲线，并与场景及图谱节点联动。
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
  const currentVal = parameterValues[primaryParam.id] ?? spec.defaultValue;
  const currentScore = evaluateParameterResponse(currentVal, spec);
  const span = Math.max(1e-6, spec.max - spec.min);
  const normalizedX = ((currentVal - spec.min) / span) * 10;
  const normalizedY = (currentScore / 100) * 5;
  const defaultNormX = ((spec.defaultValue - spec.min) / span) * 10;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-amber-600" />
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              边界参数推演沙盒
            </h4>
            <p className="text-xs text-slate-500">
              拖动滑块观察系统净收益的非线性拐点（推荐区 vs 过载衰减区）
            </p>
          </div>
        </div>
        <RoughSketchPill label="草图推演 · 拐点曲线" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* 左侧参数控制区 */}
        <div className="lg:col-span-5 space-y-4">
          {paramEntities.map((param) => {
            const pSpec = param.parameterSpec!;
            const val = parameterValues[param.id] ?? pSpec.defaultValue;
            const score = evaluateParameterResponse(val, pSpec);
            return (
              <div
                key={param.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEntityId(param.id);
                      setFocusedEntityIds([param.id]);
                    }}
                    className="text-xs font-bold text-slate-900 hover:text-sky-700 text-left"
                  >
                    {param.label}
                  </button>
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-semibold text-amber-700 border border-amber-200">
                    {val}
                    {pSpec.unit ? ` ${pSpec.unit}` : ""}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {param.summary}
                </p>

                <Slider.Root
                  className="relative flex items-center select-none touch-none w-full h-5 cursor-pointer"
                  value={[val]}
                  min={pSpec.min}
                  max={pSpec.max}
                  step={pSpec.step}
                  onValueChange={([next]) => {
                    if (typeof next === "number") {
                      setParameterValue(param.id, next);
                      setFocusedEntityIds([param.id]);
                    }
                  }}
                >
                  <Slider.Track className="bg-slate-200 relative grow rounded-full h-1.5">
                    <Slider.Range className="absolute bg-amber-500 rounded-full h-full" />
                  </Slider.Track>
                  <Slider.Thumb
                    className="block w-4 h-4 bg-white border-2 border-amber-600 rounded-full shadow hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    aria-label={param.label}
                  />
                </Slider.Root>

                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>
                    下界 {pSpec.min}
                    {pSpec.unit || ""}
                  </span>
                  <span className="text-slate-700 font-semibold">
                    推演净效用：{score}/100
                  </span>
                  <span>
                    上界 {pSpec.max}
                    {pSpec.unit || ""}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 右侧 Mafs 数学坐标曲线 */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
          <Mafs
            height={220}
            viewBox={{ x: [0, 10], y: [0, 5.2] }}
            pan={false}
            zoom={false}
          >
            <Coordinates.Cartesian
              xAxis={{ lines: 2, labels: (x) => `${Math.round(spec.min + (x / 10) * span)}` }}
              yAxis={{ lines: 1, labels: (y) => `${Math.round((y / 5) * 100)}%` }}
            />
            <Plot.OfX
              color={Theme.blue}
              y={(x) => {
                const rawV = spec.min + (x / 10) * span;
                return (evaluateParameterResponse(rawV, spec) / 100) * 5;
              }}
            />
            {/* 默认推荐拐点参考线 */}
            <Point x={defaultNormX} y={(92 / 100) * 5} color={Theme.green} />
            {/* 当前滑块位置 */}
            <Point x={normalizedX} y={normalizedY} color={Theme.orange} />
          </Mafs>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-500">
            <span>横轴：{primaryParam.label}</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> 推荐拐点 ({spec.defaultValue})
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-orange-500" /> 当前设定 ({currentVal})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

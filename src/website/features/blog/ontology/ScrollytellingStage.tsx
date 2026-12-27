import { useCallback, useState } from "react";
import type {
  KnowledgeOntology,
  OntologyEntity,
  OntologyScrollyStep,
} from "@/data/ontology/schema";
import CausalDagCanvas from "./CausalDagCanvas";
import { useOntologyStore } from "./ontologyStore";

interface ScrollytellingStageProps {
  ontology: KnowledgeOntology;
  onAskNode?: (entity: OntologyEntity) => void;
}

/**
 * 脉络导览舞台：上方紧凑横向步骤条 + 焦点解读条，下方 100% 全宽结构图，彻底避免窄栏挤压裁切。
 */
export default function ScrollytellingStage({
  ontology,
  onAskNode,
}: ScrollytellingStageProps) {
  const setFocusedEntityIds = useOntologyStore((s) => s.setFocusedEntityIds);
  const setActiveScenarioId = useOntologyStore((s) => s.setActiveScenarioId);
  const setZoomLayer = useOntologyStore((s) => s.setZoomLayer);

  const [activeStepId, setActiveStepId] = useState<string>(
    ontology.scrollytelling[0]?.id ?? ""
  );

  const applyStep = useCallback(
    (step: OntologyScrollyStep) => {
      setActiveStepId(step.id);
      setFocusedEntityIds(step.focusEntityIds);
      if (step.scenarioId) {
        setActiveScenarioId(step.scenarioId);
      }
      setZoomLayer(step.lens === "evidence" ? 1 : 0);
    },
    [setFocusedEntityIds, setActiveScenarioId, setZoomLayer]
  );

  if (ontology.scrollytelling.length === 0) {
    return <CausalDagCanvas ontology={ontology} onAskNode={onAskNode} />;
  }

  const activeStep =
    ontology.scrollytelling.find((s) => s.id === activeStepId) ??
    ontology.scrollytelling[0];

  return (
    <div className="space-y-3">
      {/* 顶部紧凑步骤导航条（不再挤占右侧画布宽度） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {ontology.scrollytelling.map((step, idx) => {
          const isActive = activeStep?.id === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => applyStep(step)}
              className={`text-left rounded-xl border px-3 py-2.5 transition-all cursor-pointer ${
                isActive
                  ? "border-sky-600 bg-sky-50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-[10px] font-mono font-semibold text-sky-700 mb-0.5">
                <span>STEP {String(idx + 1).padStart(2, "0")}</span>
                <span className="text-slate-400">
                  {step.focusEntityIds.length} 节点
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900 line-clamp-1">
                {step.stepTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* 当前步骤一句话白话解读 */}
      {activeStep && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-2.5 text-xs text-slate-800 leading-relaxed">
          <span className="font-bold text-sky-900 mr-1.5">
            {activeStep.stepTitle}：
          </span>
          <span>{activeStep.assertion}</span>
        </div>
      )}

      {/* 100% 全宽结构图画布 */}
      <CausalDagCanvas
        ontology={ontology}
        heightClass="h-[560px]"
        onAskNode={onAskNode}
      />
    </div>
  );
}

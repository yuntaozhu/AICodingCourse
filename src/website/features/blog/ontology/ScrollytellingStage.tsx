import { useCallback, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import type { KnowledgeOntology, OntologyScrollyStep } from "@/data/ontology/schema";
import CausalDagCanvas from "./CausalDagCanvas";
import { useOntologyStore } from "./ontologyStore";

interface ScrollyCardProps {
  step: OntologyScrollyStep;
  index: number;
  isActive: boolean;
  onScrollEnter: (step: OntologyScrollyStep) => void;
  onSelect: (step: OntologyScrollyStep) => void;
}

function ScrollyAssertionCard({
  step,
  index,
  isActive,
  onScrollEnter,
  onSelect,
}: ScrollyCardProps) {
  const { ref } = useInView({
    threshold: 0.6,
    rootMargin: "-20% 0px -35% 0px",
    onChange: (inView) => {
      if (inView) {
        onScrollEnter(step);
      }
    },
  });

  return (
    <div
      ref={ref}
      onClick={() => onSelect(step)}
      onMouseEnter={() => onSelect(step)}
      className={`cursor-pointer rounded-2xl border p-4 transition-all ${
        isActive
          ? "border-sky-500 bg-sky-50/70 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="font-mono text-[11px] font-semibold text-sky-700">
          STEP {String(index + 1).padStart(2, "0")}
        </span>
        <span className="text-[11px] text-slate-400">
          聚焦 {step.focusEntityIds.length} 个节点
        </span>
      </div>
      <h4 className="text-sm font-bold text-slate-900 mb-1.5">{step.stepTitle}</h4>
      <p className="text-xs text-slate-600 leading-relaxed">{step.assertion}</p>
    </div>
  );
}

interface ScrollytellingStageProps {
  ontology: KnowledgeOntology;
}

/**
 * 滚动叙事联动舞台：左侧 35% 短断言卡片，右侧 65% Sticky 画布。移动端自动退化为纵向卡片流。
 */
export default function ScrollytellingStage({
  ontology,
}: ScrollytellingStageProps) {
  const setFocusedEntityIds = useOntologyStore((s) => s.setFocusedEntityIds);
  const setActiveScenarioId = useOntologyStore((s) => s.setActiveScenarioId);
  const setZoomLayer = useOntologyStore((s) => s.setZoomLayer);

  const [activeStepId, setActiveStepId] = useState<string>(
    ontology.scrollytelling[0]?.id ?? ""
  );
  const activeStepIdRef = useRef<string>(activeStepId);
  const lastSwitchTimeRef = useRef<number>(0);

  const applyStep = useCallback(
    (step: OntologyScrollyStep) => {
      if (activeStepIdRef.current === step.id) return;
      activeStepIdRef.current = step.id;
      setActiveStepId(step.id);
      setFocusedEntityIds(step.focusEntityIds);
      if (step.scenarioId) {
        setActiveScenarioId(step.scenarioId);
      }
      setZoomLayer(step.lens === "evidence" ? 2 : 1);
    },
    [setFocusedEntityIds, setActiveScenarioId, setZoomLayer]
  );

  const handleScrollEnter = useCallback(
    (step: OntologyScrollyStep) => {
      const now = Date.now();
      // 防止首屏多张卡片同时进入视口时发生高频互抢
      if (now - lastSwitchTimeRef.current < 150) return;
      lastSwitchTimeRef.current = now;
      applyStep(step);
    },
    [applyStep]
  );

  if (ontology.scrollytelling.length === 0) {
    return <CausalDagCanvas ontology={ontology} />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* 左侧 35% (5/12) 短断言卡片列 */}
      <div className="lg:col-span-5 space-y-4">
        {ontology.scrollytelling.map((step, idx) => (
          <ScrollyAssertionCard
            key={step.id}
            step={step}
            index={idx}
            isActive={activeStepId === step.id}
            onScrollEnter={handleScrollEnter}
            onSelect={applyStep}
          />
        ))}
      </div>

      {/* 右侧 65% (7/12) Sticky 联动画布（固定高度避免滚动重排抖动） */}
      <div className="lg:col-span-7 lg:sticky lg:top-20">
        <CausalDagCanvas ontology={ontology} heightClass="h-[520px]" />
      </div>
    </div>
  );
}

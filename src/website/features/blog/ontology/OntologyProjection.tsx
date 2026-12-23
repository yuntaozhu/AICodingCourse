import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { PenTool } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import AiContextExportBar from "./AiContextExportBar";
import { useOntologyStore, type OntologyLens } from "./ontologyStore";
import ScenarioDiffTabs from "./ScenarioDiffTabs";
import SemanticDomMirror from "./SemanticDomMirror";

const CausalDagCanvas = lazy(() => import("./CausalDagCanvas"));
const ScrollytellingStage = lazy(() => import("./ScrollytellingStage"));
const EvidenceChart = lazy(() => import("./EvidenceChart"));
const ParameterSandbox = lazy(() => import("./ParameterSandbox"));
const OntologyWhiteboard = lazy(() => import("./OntologyWhiteboard"));

interface OntologyProjectionProps {
  ontology: KnowledgeOntology;
  title: string;
  canonicalUrl: string;
  lens?: OntologyLens;
  showExportBar?: boolean;
}

function ProjectionFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-xs text-slate-500 animate-pulse">
      正在加载交互式本体画布与推演引擎…
    </div>
  );
}

/**
 * 总控投影容器：根据 lens 按需懒加载渲染引擎，同时挂载语义化 DOM 镜像与 AI 原生导出栏。
 */
export default function OntologyProjection({
  ontology,
  title,
  canonicalUrl,
  lens = "full",
  showExportBar = true,
}: OntologyProjectionProps) {
  const reset = useOntologyStore((s) => s.reset);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);

  const defaultParams = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of ontology.entities) {
      if (e.type === "parameter" && e.parameterSpec) {
        map[e.id] = e.parameterSpec.defaultValue;
      }
    }
    return map;
  }, [ontology.entities]);

  useEffect(() => {
    const firstScenario = ontology.scenarios[0];
    reset(firstScenario?.id ?? null, {
      ...defaultParams,
      ...(firstScenario?.parameterOverrides ?? {}),
    });
  }, [ontology.slug, ontology.scenarios, defaultParams, reset]);

  return (
    <section
      aria-label="本体交互知识视图"
      className="space-y-5 my-6"
      data-ontology-slug={ontology.slug}
      data-ontology-lens={lens}
    >
      <SemanticDomMirror ontology={ontology} canonicalUrl={canonicalUrl} />

      {showExportBar && (
        <AiContextExportBar
          ontology={ontology}
          title={title}
          slug={ontology.slug}
        />
      )}

      {/* 核心命题横幅 */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 text-slate-50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[240px]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300 mb-1">
            Ontology Thesis · 单一事实源
          </div>
          <p className="text-sm font-medium leading-relaxed">{ontology.thesis}</p>
        </div>
        <button
          type="button"
          onClick={() => setWhiteboardOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors shrink-0"
        >
          <PenTool className="h-3.5 w-3.5 text-sky-300" />
          <span>在白板中 Fork 推演</span>
        </button>
      </div>

      {whiteboardOpen && (
        <Suspense fallback={null}>
          <OntologyWhiteboard
            ontology={ontology}
            onClose={() => setWhiteboardOpen(false)}
          />
        </Suspense>
      )}

      <Suspense fallback={<ProjectionFallback />}>
        {lens === "dag" && <CausalDagCanvas ontology={ontology} />}

        {lens === "evidence" && <EvidenceChart ontology={ontology} />}

        {lens === "sandbox" && <ParameterSandbox ontology={ontology} />}

        {lens === "diff" && (
          <div className="space-y-4">
            <ScenarioDiffTabs ontology={ontology} />
            <CausalDagCanvas ontology={ontology} />
          </div>
        )}

        {lens === "scrollytelling" && (
          <ScrollytellingStage ontology={ontology} />
        )}

        {lens === "full" && (
          <div className="space-y-5">
            <ScenarioDiffTabs ontology={ontology} />
            <ScrollytellingStage ontology={ontology} />
            <ParameterSandbox ontology={ontology} />
            <EvidenceChart ontology={ontology} />
          </div>
        )}
      </Suspense>
    </section>
  );
}

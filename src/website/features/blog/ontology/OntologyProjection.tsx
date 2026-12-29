import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { FlaskConical, PenTool } from "lucide-react";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";
import AiContextExportBar from "./AiContextExportBar";
import ArchetypeViews from "./ArchetypeViews";
import OntologyAskPanel from "./OntologyAskPanel";
import OntologyBoundariesCard from "./OntologyBoundariesCard";
import {
  useOntologyStore,
  type OntologyAskContext,
  type OntologyLens,
} from "./ontologyStore";
import ProjectReadinessFork from "./ProjectReadinessFork";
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
      正在加载交互式推演视图…
    </div>
  );
}

/**
 * 总控投影容器：受安全白名单约束的声明式投影，整合先猜后看、适用边界、项目自检映射与轻量 AI 追问。
 */
export default function OntologyProjection({
  ontology,
  title,
  canonicalUrl,
  lens = "full",
  showExportBar = true,
}: OntologyProjectionProps) {
  const reset = useOntologyStore((s) => s.reset);
  const askContext = useOntologyStore((s) => s.askContext);
  const openAsk = useOntologyStore((s) => s.openAsk);
  const closeAsk = useOntologyStore((s) => s.closeAsk);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const [disabledAblations, setDisabledAblations] = useState<Record<string, boolean>>({});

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
    const id = window.requestAnimationFrame(() => setDisabledAblations({}));
    return () => window.cancelAnimationFrame(id);
  }, [ontology.slug, ontology.scenarios, defaultParams, reset]);

  const openAskPanel = (ctx: OntologyAskContext) => {
    openAsk(ctx);
  };

  const handleAskNode = (entity: OntologyEntity) => {
    openAskPanel({
      nodeId: entity.id,
      nodeLabel: entity.label,
      presetType: "how_to_apply",
    });
  };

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

      {/* 核心命题横幅（把自由白板收为次级按钮） */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 text-slate-50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[240px]">
          <div className="text-[11px] font-mono uppercase tracking-wider text-sky-300 mb-1">
            一句话核心结论
          </div>
          <p className="text-sm font-medium leading-relaxed">{ontology.thesis}</p>
        </div>
        <button
          type="button"
          onClick={() => setWhiteboardOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors shrink-0 cursor-pointer"
        >
          <PenTool className="h-3 w-3 text-slate-400" />
          <span>高级：自由白板草图</span>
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
        {lens === "dag" && (
          <CausalDagCanvas ontology={ontology} onAskNode={handleAskNode} />
        )}

        {lens === "evidence" && <EvidenceChart ontology={ontology} />}

        {lens === "sandbox" && <ParameterSandbox ontology={ontology} />}

        {lens === "diff" && (
          <div className="space-y-4">
            <ScenarioDiffTabs ontology={ontology} />
            <CausalDagCanvas ontology={ontology} onAskNode={handleAskNode} />
          </div>
        )}

        {lens === "scrollytelling" && (
          <ScrollytellingStage ontology={ontology} onAskNode={handleAskNode} />
        )}

        {lens === "full" && (
          <div className="space-y-5">
            <ScenarioDiffTabs ontology={ontology} />
            <ArchetypeViews ontology={ontology} onOpenAsk={openAskPanel} />
            <ScrollytellingStage ontology={ontology} onAskNode={handleAskNode} />

            {/* 消融实验开关（仅 frontier_research 等配置了 ablationControls 的文章展示） */}
            {ontology.ablationControls && ontology.ablationControls.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-indigo-600" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      消融对比：关掉某一项设计，效果会掉多少？
                    </h4>
                    <p className="text-xs text-slate-500">
                      点击关闭某项机制，观察实验对照中记录的真实落差
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {ontology.ablationControls.map((ctrl) => {
                    const isOff = Boolean(disabledAblations[ctrl.id]);
                    return (
                      <button
                        key={ctrl.id}
                        type="button"
                        onClick={() =>
                          setDisabledAblations((prev) => ({
                            ...prev,
                            [ctrl.id]: !prev[ctrl.id],
                          }))
                        }
                        className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                          isOff
                            ? "border-rose-300 bg-rose-50/70"
                            : "border-emerald-200 bg-emerald-50/40 hover:border-emerald-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-slate-900">
                            {isOff ? `已关闭：${ctrl.label}` : `已开启：${ctrl.label}`}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              isOff
                                ? "bg-rose-600 text-white"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isOff ? ctrl.deltaLabel : "正常运行"}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed">
                          {ctrl.effectSummary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <ParameterSandbox ontology={ontology} />
            <EvidenceChart ontology={ontology} />

            {/* 适用边界一等公民卡片 */}
            <OntologyBoundariesCard
              ontology={ontology}
              onAskBoundary={() => {
                try {
                  void fetch("/api/blog/telemetry", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      slug: ontology.slug,
                      eventType: "boundary_ask",
                    }),
                  });
                } catch {
                  /* ignore */
                }
                openAskPanel({ presetType: "when_invalid" });
              }}
            />

            {/* 映射到我的项目交互自检清单 */}
            <ProjectReadinessFork
              ontology={ontology}
              onOpenAsk={openAskPanel}
            />
          </div>
        )}
      </Suspense>

      {/* 右侧滑出式上下文追问抽屉（零页面跳动） */}
      <OntologyAskPanel
        ontology={ontology}
        context={askContext}
        onClose={closeAsk}
      />
    </section>
  );
}

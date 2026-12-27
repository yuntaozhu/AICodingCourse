import { useEffect, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { AlertCircle, CheckCircle2, GitCompareArrows, HelpCircle, Wrench } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

function postTelemetry(payload: {
  slug: string;
  eventType: "guess_result" | "scenario_run";
  nodeId?: string;
  guessedNodeId?: string;
  actualNodeId?: string;
  skipped?: boolean;
}) {
  try {
    void fetch("/api/blog/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    /* ignore silent telemetry failure */
  }
}

interface ScenarioDiffTabsProps {
  ontology: KnowledgeOntology;
}

/**
 * 场景推演与「3 秒先猜后看」对比器：切换反面踩坑场景时先引导盲猜，揭晓后同屏保留双色反差并列出最小修复动作。
 */
export default function ScenarioDiffTabs({ ontology }: ScenarioDiffTabsProps) {
  const {
    activeScenarioId,
    setActiveScenarioId,
    applyScenarioOverrides,
    guessPhase,
    guessedEntityId,
    startGuess,
    skipGuess,
    resetGuess,
  } = useOntologyStore();

  const [cohortStats, setCohortStats] = useState<{
    totalGuesses: number;
    nodeCounts: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    if (guessPhase !== "revealed" || !guessedEntityId) return;
    let cancelled = false;
    fetch(`/api/blog/telemetry/summary?slug=${encodeURIComponent(ontology.slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { totalGuesses?: number; nodeCounts?: Record<string, number> } | null) => {
        if (!cancelled && data && typeof data.totalGuesses === "number") {
          setCohortStats({
            totalGuesses: data.totalGuesses,
            nodeCounts: data.nodeCounts || {},
          });
        }
      })
      .catch(() => {
        /* ignore */
      });
    return () => {
      cancelled = true;
    };
  }, [guessPhase, guessedEntityId, ontology.slug]);

  if (ontology.scenarios.length === 0) return null;

  const currentId = activeScenarioId ?? ontology.scenarios[0]?.id ?? "";
  const activeScenario =
    ontology.scenarios.find((s) => s.id === currentId) ?? ontology.scenarios[0];

  const handleScenarioChange = (val: string) => {
    setActiveScenarioId(val);
    const nextScenario = ontology.scenarios.find((s) => s.id === val);
    if (nextScenario?.parameterOverrides) {
      applyScenarioOverrides(nextScenario.parameterOverrides);
    }
    if (nextScenario && nextScenario.brokenEntityIds.length > 0 && nextScenario.guessPrompt) {
      startGuess();
    } else {
      resetGuess();
    }
    postTelemetry({
      slug: ontology.slug,
      eventType: "scenario_run",
      nodeId: val,
    });
  };

  const hasBroken = (activeScenario?.brokenEntityIds.length ?? 0) > 0;
  const guessedEntity = guessedEntityId
    ? ontology.entities.find((e) => e.id === guessedEntityId)
    : null;
  const expectedBrokenId =
    activeScenario?.expectedBrokenId || activeScenario?.brokenEntityIds[0] || "";
  const guessHit =
    Boolean(guessedEntityId) &&
    Boolean(activeScenario?.brokenEntityIds.includes(guessedEntityId!));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <GitCompareArrows className="h-4 w-4 text-sky-600" />
        <h4 className="text-sm font-bold text-slate-900">场景故障预演（切场景看哪里会翻车）</h4>
      </div>

      <Tabs.Root value={currentId} onValueChange={handleScenarioChange}>
        <Tabs.List className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
          {ontology.scenarios.map((scenario) => (
            <Tabs.Trigger
              key={scenario.id}
              value={scenario.id}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-200 bg-slate-50 data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:border-slate-900 transition-colors cursor-pointer"
            >
              {scenario.title}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {activeScenario && (
          <div className="mt-3 min-h-[104px] text-xs leading-relaxed">
            {/* 阶段 A：等待读者先盲猜一步 */}
            {hasBroken && guessPhase === "waiting" ? (
              <div className="rounded-xl border-2 border-dashed border-amber-400 bg-amber-50/70 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2">
                  <HelpCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-950">
                      先用 3 秒做个直觉预判：
                    </div>
                    <p className="mt-0.5 text-amber-900">
                      {activeScenario.guessPrompt}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-amber-800">
                    请直接在下方结构图中点击你认为最先失控的卡片
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      skipGuess();
                      postTelemetry({
                        slug: ontology.slug,
                        eventType: "guess_result",
                        actualNodeId: expectedBrokenId,
                        skipped: true,
                      });
                    }}
                    className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
                  >
                    直接看结果
                  </button>
                </div>
              </div>
            ) : hasBroken && guessPhase === "revealed" ? (
              /* 阶段 B：揭晓对比（保留直觉预判 vs 实际失控点反差 + 修复动作） */
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {guessedEntity ? (
                    guessHit ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        预判准确：「{guessedEntity.label}」确实最先受冲击
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-950">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-700" />
                        直觉预判「{guessedEntity.label}」（虚线琥珀）vs 实际失控点（实心红框）
                      </span>
                    )
                  ) : (
                    <span className="font-bold text-rose-900">
                      故障诊断与修复建议
                    </span>
                  )}
                </div>

                <p className="text-slate-800">
                  {activeScenario.contrastExplanation || activeScenario.description}
                </p>

                {cohortStats &&
                  cohortStats.totalGuesses >= 10 &&
                  guessedEntityId &&
                  (cohortStats.nodeCounts[guessedEntityId] ?? 0) > 0 && (
                    <div className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                      群体参考：在近期 {cohortStats.totalGuesses} 次预判中，有{" "}
                      {Math.round(
                        ((cohortStats.nodeCounts[guessedEntityId] ?? 0) /
                          cohortStats.totalGuesses) *
                          100
                      )}
                      % 的读者第一次也选了这个节点。
                    </div>
                  )}

                {activeScenario.repairActions && activeScenario.repairActions.length > 0 && (
                  <div className="rounded-lg border border-rose-200/80 bg-white p-2.5 space-y-1">
                    <div className="inline-flex items-center gap-1 font-semibold text-slate-900">
                      <Wrench className="h-3.5 w-3.5 text-sky-600" />
                      <span>最小修复动作：</span>
                    </div>
                    <ul className="list-disc pl-4 text-slate-700 space-y-0.5">
                      {activeScenario.repairActions.map((act, idx) => (
                        <li key={idx}>{act}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              /* 正常基线场景 */
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-slate-700">
                {activeScenario.description}
              </div>
            )}
          </div>
        )}
      </Tabs.Root>
    </div>
  );
}

import * as Tabs from "@radix-ui/react-tabs";
import { GitCompareArrows } from "lucide-react";
import type { KnowledgeOntology } from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

interface ScenarioDiffTabsProps {
  ontology: KnowledgeOntology;
}

/**
 * 反事实场景 Δ 差异切换器：基于 Radix Tabs 切换场景，在图谱中直观标出新增生效路径与失效节点。
 */
export default function ScenarioDiffTabs({ ontology }: ScenarioDiffTabsProps) {
  const { activeScenarioId, setActiveScenarioId, applyScenarioOverrides } =
    useOntologyStore();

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
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <GitCompareArrows className="h-4 w-4 text-sky-600" />
        <h4 className="text-sm font-semibold text-slate-900">场景推演与差异对比</h4>
      </div>

      <Tabs.Root value={currentId} onValueChange={handleScenarioChange}>
        <Tabs.List className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
          {ontology.scenarios.map((scenario) => (
            <Tabs.Trigger
              key={scenario.id}
              value={scenario.id}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 bg-slate-50 data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:border-slate-900 transition-colors"
            >
              {scenario.title}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        {activeScenario && (
          <div className="mt-3 text-xs text-slate-600 leading-relaxed space-y-2">
            <p>{activeScenario.description}</p>
            <div className="flex flex-wrap gap-2">
              {activeScenario.highlightEntityIds.length > 0 && (
                <span className="rounded bg-sky-50 px-2 py-0.5 text-sky-800 border border-sky-200">
                  高亮节点：{activeScenario.highlightEntityIds.join("、")}
                </span>
              )}
              {activeScenario.brokenEntityIds.length > 0 && (
                <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800 border border-rose-200">
                  失效节点：{activeScenario.brokenEntityIds.join("、")}
                </span>
              )}
            </div>
          </div>
        )}
      </Tabs.Root>
    </div>
  );
}

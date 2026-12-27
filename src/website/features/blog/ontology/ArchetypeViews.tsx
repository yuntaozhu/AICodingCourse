import { useMemo, useState } from "react";
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Filter,
  GitCommitHorizontal,
  ShieldCheck,
} from "lucide-react";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";
import type { OntologyAskContext } from "./OntologyAskPanel";

interface ArchetypeViewProps {
  ontology: KnowledgeOntology;
  onOpenAsk: (ctx: OntologyAskContext) => void;
}

/**
 * 1. 工具选型与横评对比视图（comparison）：
 * 根据读者勾选的约束条件过滤候选方案，保留核心权衡对照。
 */
function ComparisonMatrixView({ ontology, onOpenAsk }: ArchetypeViewProps) {
  const [selectedConstraints, setSelectedConstraints] = useState<Record<string, boolean>>({});

  const constraints = useMemo(
    () => ontology.entities.filter((e) => e.type === "constraint"),
    [ontology.entities]
  );
  const candidates = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "mechanism" || e.type === "claim"
      ),
    [ontology.entities]
  );

  const conflictMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const r of ontology.relations) {
      if (r.predicate === "opposes" || r.predicate === "trades_off") {
        const list = map.get(r.from) ?? [];
        list.push(r.label || "存在条件权衡");
        map.set(r.from, list);
      }
    }
    return map;
  }, [ontology.relations]);

  const activeFilterIds = Object.keys(selectedConstraints).filter(
    (id) => selectedConstraints[id]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-sky-600" />
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              条件约束选型器
            </h4>
            <p className="text-xs text-slate-500">
              先勾选你的团队硬约束，再看各个方案的取舍代价
            </p>
          </div>
        </div>
      </div>

      {constraints.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {constraints.map((c) => {
            const active = Boolean(selectedConstraints[c.id]);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() =>
                  setSelectedConstraints((prev) => ({
                    ...prev,
                    [c.id]: !prev[c.id],
                  }))
                }
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-sky-600 bg-sky-50 text-sky-900"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                }`}
              >
                {active ? "✓ " : "+ "}
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {candidates.map((item) => {
          const conflicts = conflictMap.get(item.id) ?? [];
          const hasOpposingConstraint = ontology.relations.some(
            (r) =>
              r.predicate === "opposes" &&
              ((r.from === item.id && activeFilterIds.includes(r.to)) ||
                (r.to === item.id && activeFilterIds.includes(r.from)))
          );
          return (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition-all ${
                hasOpposingConstraint
                  ? "border-slate-200 bg-slate-50/70 opacity-55"
                  : "border-slate-200 bg-white hover:border-sky-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h5 className="text-sm font-bold text-slate-900">{item.label}</h5>
                {hasOpposingConstraint ? (
                  <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 shrink-0">
                    与当前约束冲突
                  </span>
                ) : (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shrink-0">
                    可入选
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {item.summary}
              </p>
              {conflicts.length > 0 && (
                <div className="mt-2 text-[11px] text-amber-700 bg-amber-50/70 rounded-lg px-2.5 py-1.5">
                  权衡提示：{conflicts.join("；")}
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  onOpenAsk({
                    nodeId: item.id,
                    nodeLabel: item.label,
                    presetType: "how_to_apply",
                  })
                }
                className="mt-2.5 text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
              >
                追问在我司场景下该不该选它 →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 2. 实战复盘与踩坑排障视图（postmortem）：
 * 故障演化时间线 + Before（无门禁翻车）/ After（加门禁拦截）对比。
 */
function PostmortemTimelineView({ ontology, onOpenAsk }: ArchetypeViewProps) {
  const timelineNodes = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "question" || e.type === "mechanism" || e.type === "constraint"
      ),
    [ontology.entities]
  );
  const [activeId, setActiveId] = useState<string>(timelineNodes[0]?.id ?? "");
  const activeNode =
    timelineNodes.find((n) => n.id === activeId) ?? timelineNodes[0] ?? null;

  const relatedGuards = useMemo(() => {
    if (!activeNode) return [];
    const targetIds = new Set(
      ontology.relations
        .filter((r) => r.from === activeNode.id || r.to === activeNode.id)
        .flatMap((r) => [r.from, r.to])
    );
    return ontology.entities.filter(
      (e) => e.type === "constraint" && (targetIds.has(e.id) || e.id === activeNode.id)
    );
  }, [activeNode, ontology.entities, ontology.relations]);

  if (timelineNodes.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <GitCommitHorizontal className="h-4 w-4 text-rose-600" />
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            故障演化时间线与门禁拦截对比
          </h4>
          <p className="text-xs text-slate-500">
            点选事故演进环节，对比「裸奔上线」与「加门禁拦截」的真实差异
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {timelineNodes.map((node, idx) => {
          const active = node.id === activeNode?.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveId(node.id)}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
              }`}
            >
              <span className="font-mono text-[10px] opacity-75 mr-1.5">
                0{idx + 1}
              </span>
              <span className="font-semibold">{node.label}</span>
            </button>
          );
        })}
      </div>

      {activeNode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-rose-900">
              <AlertOctagon className="h-4 w-4 text-rose-600" />
              <span>Before · 缺少门禁时会发生什么</span>
            </div>
            <p className="text-rose-950/90 leading-relaxed">
              {activeNode.summary}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>After · 对应物理门禁如何拦住</span>
            </div>
            {relatedGuards.length > 0 ? (
              <ul className="space-y-1 text-emerald-950/90">
                {relatedGuards.map((g) => (
                  <li key={g.id} className="leading-relaxed">
                    <span className="font-semibold">{g.label}：</span>
                    {g.summary}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-emerald-950/90 leading-relaxed">
                在当前节点执行前补齐输入校验与人工确认门禁，阻止错误继续向后级联。
              </p>
            )}
            <button
              type="button"
              onClick={() =>
                onOpenAsk({
                  nodeId: activeNode.id,
                  nodeLabel: activeNode.label,
                  presetType: "what_breaks",
                })
              }
              className="mt-1 inline-block text-[11px] font-semibold text-emerald-800 hover:underline cursor-pointer"
            >
              自查我司系统是否已有该隐患 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 3. 方法论与渐进实操视图（playbook）：
 * 按依赖顺序组织渐进里程碑，支持勾选当前进度与复制单步执行清单。
 */
function PlaybookMilestoneView({ ontology, onOpenAsk }: ArchetypeViewProps) {
  const steps = useMemo(
    () =>
      ontology.entities.filter(
        (e) => e.type === "mechanism" || e.type === "constraint" || e.type === "claim"
      ),
    [ontology.entities]
  );
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const nextStepId = useMemo(
    () => steps.find((s) => !doneMap[s.id])?.id ?? null,
    [steps, doneMap]
  );

  const copyStepTemplate = async (step: OntologyEntity) => {
    const text = `## 实操步骤：${step.label}\n\n- 目标说明：${step.summary}\n- 来源文章：${ontology.slug}\n`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(step.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      /* ignore */
    }
  };

  if (steps.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            渐进实操里程碑（勾选已完成步骤，定位当前起点）
          </h4>
          <p className="text-xs text-slate-500">
            不必一步到位，先勾掉你已经具备的环节，系统会高亮你今天该做的下一步
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {steps.map((step, idx) => {
          const isDone = Boolean(doneMap[step.id]);
          const isNext = step.id === nextStepId;
          return (
            <div
              key={step.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                isDone
                  ? "border-emerald-200 bg-emerald-50/40"
                  : isNext
                    ? "border-sky-400 bg-sky-50/50 ring-1 ring-sky-200"
                    : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() =>
                      setDoneMap((prev) => ({
                        ...prev,
                        [step.id]: !prev[step.id],
                      }))
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-slate-400">
                        STEP 0{idx + 1}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          isDone ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {step.label}
                      </span>
                      {isNext && (
                        <span className="rounded bg-sky-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          建议下一步
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {step.summary}
                    </p>
                  </div>
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void copyStepTemplate(step)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedId === step.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span>已复制</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="h-3 w-3" />
                        <span>复制步骤</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAsk({
                        nodeId: step.id,
                        nodeLabel: step.label,
                        presetType: "how_to_apply",
                      })
                    }
                    className="text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
                  >
                    展开问细节
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ArchetypeViews({ ontology, onOpenAsk }: ArchetypeViewProps) {
  if (ontology.articleArchetype === "comparison") {
    return <ComparisonMatrixView ontology={ontology} onOpenAsk={onOpenAsk} />;
  }
  if (ontology.articleArchetype === "postmortem") {
    return <PostmortemTimelineView ontology={ontology} onOpenAsk={onOpenAsk} />;
  }
  if (ontology.articleArchetype === "playbook") {
    return <PlaybookMilestoneView ontology={ontology} onOpenAsk={onOpenAsk} />;
  }
  return null;
}

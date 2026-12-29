import { useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Layers, X } from "lucide-react";
import type {
  EpistemicStatus,
  KnowledgeOntology,
  OntologyEntity,
  OntologyEntityType,
  OntologyPredicate,
} from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";
import {
  loadNodeMarksForSlug,
  saveNodeMarkForSlug,
  type NodeMarkStatus,
} from "./readerProfileStore";

/** 面向读者的白话角色标签（隐藏学术本体术语） */
const PLAIN_ROLE_BADGE: Record<OntologyEntityType, { label: string; cls: string }> = {
  question: { label: "遇到了什么坑", cls: "bg-violet-100 text-violet-800" },
  claim: { label: "核心结论", cls: "bg-sky-100 text-sky-800" },
  evidence: { label: "真实效果", cls: "bg-emerald-100 text-emerald-800" },
  mechanism: { label: "怎么解决", cls: "bg-indigo-100 text-indigo-800" },
  parameter: { label: "关键调节项", cls: "bg-amber-100 text-amber-800" },
  constraint: { label: "必须守住的底线", cls: "bg-rose-100 text-rose-800" },
};

const EPISTEMIC_STYLE: Record<EpistemicStatus, { label: string; border: string }> = {
  fact: { label: "客观事实", border: "border-sky-300 bg-white" },
  verified_experience: { label: "实战经验", border: "border-emerald-300 bg-emerald-50/35" },
  hypothesis: { label: "待验证假设", border: "border-dashed border-amber-400 bg-amber-50/35" },
};

const PREDICATE_EDGE_STYLE: Record<
  OntologyPredicate,
  { stroke: string; dash?: string; label: string }
> = {
  causes: { stroke: "#0284c7", label: "引出" },
  supports: { stroke: "#059669", label: "支撑" },
  constrains: { stroke: "#d97706", dash: "6 4", label: "约束" },
  opposes: { stroke: "#dc2626", dash: "4 3", label: "冲突" },
  trades_off: { stroke: "#ea580c", dash: "5 3", label: "权衡" },
  depends_on: { stroke: "#64748b", label: "前置依赖" },
};

interface OntologyNodeData extends Record<string, unknown> {
  entity: OntologyEntity;
  zoomLayer: 0 | 1 | 2;
  markStatus: NodeMarkStatus;
  isFocused: boolean;
  isBroken: boolean;
  isGuessed: boolean;
  isSelected: boolean;
}

function OntologyCustomNode({ data }: NodeProps<Node<OntologyNodeData>>) {
  const { entity, zoomLayer, markStatus, isFocused, isBroken, isGuessed, isSelected } = data;
  const badge = PLAIN_ROLE_BADGE[entity.type];
  const epistemic = EPISTEMIC_STYLE[entity.epistemicStatus];

  return (
    <div
      className={`w-[244px] rounded-xl border-2 px-3.5 py-2.5 shadow-sm transition-all ${
        isBroken
          ? "border-rose-500 bg-rose-50/95 ring-2 ring-rose-300"
          : isGuessed
            ? "border-dashed border-amber-500 bg-amber-50/90 ring-2 ring-amber-300"
            : epistemic.border
      } ${
        !isBroken && !isGuessed && (isFocused || isSelected)
          ? "ring-2 ring-sky-500 ring-offset-2 shadow-md"
          : ""
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-slate-400 !w-2 !h-2" />
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
          {badge.label}
        </span>
        <div className="flex items-center gap-1">
          {markStatus === "applied" && (
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
              ✓ 已用上
            </span>
          )}
          {markStatus === "question" && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              ? 存疑
            </span>
          )}
          {isBroken ? (
            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              实际失控点
            </span>
          ) : isGuessed ? (
            <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              你的直觉预判
            </span>
          ) : (
            <span className="text-[10px] text-slate-400">{epistemic.label}</span>
          )}
        </div>
      </div>
      <div
        className={`text-[13px] font-bold leading-snug ${
          isBroken ? "text-rose-800" : "text-slate-900"
        }`}
      >
        {entity.label}
      </div>
      {zoomLayer >= 1 && (
        <p
          className={`mt-1 text-[11px] leading-relaxed text-slate-600 ${
            zoomLayer === 1 ? "line-clamp-2" : "line-clamp-3"
          }`}
        >
          {entity.summary}
        </p>
      )}
      {zoomLayer === 2 && (entity.takeaway || entity.metricsSource) && (
        <div className="mt-1.5 rounded bg-slate-100/80 px-2 py-0.5 text-[10px] text-slate-500 truncate">
          实证：{entity.takeaway || entity.metricsSource}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-slate-400 !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { ontologyNode: OntologyCustomNode };
const NODE_WIDTH = 248;
const H_SPACING = 32;
const V_SPACING = 56;

function getNodeHeightForLayer(zoomLayer: 0 | 1 | 2): number {
  if (zoomLayer === 0) return 82;
  if (zoomLayer === 1) return 118;
  return 146;
}

/**
 * 轻量同步分层布局器：按拓扑层级从上到下（DOWN）居中排布，替代 1.1 MB 的 elkjs。
 */
function computeTopDownDagPositions(
  entities: OntologyEntity[],
  relations: Array<{ from: string; to: string }>,
  zoomLayer: 0 | 1 | 2
): Map<string, { x: number; y: number }> {
  const posMap = new Map<string, { x: number; y: number }>();
  if (entities.length === 0) return posMap;

  const ids = entities.map((e) => e.id);
  const idSet = new Set(ids);
  const adj = new Map<string, string[]>();
  const inDeg = new Map<string, number>();
  for (const id of ids) {
    adj.set(id, []);
    inDeg.set(id, 0);
  }
  for (const r of relations) {
    if (!idSet.has(r.from) || !idSet.has(r.to) || r.from === r.to) continue;
    adj.get(r.from)!.push(r.to);
    inDeg.set(r.to, (inDeg.get(r.to) ?? 0) + 1);
  }

  // Kahn 拓扑排序 + 最长路径分层（遇到环时按剩余最小入度打破）
  const rank = new Map<string, number>();
  const remainingIn = new Map(inDeg);
  const visited = new Set<string>();
  const queue: string[] = [];

  for (const id of ids) {
    rank.set(id, 0);
    if ((remainingIn.get(id) ?? 0) === 0) queue.push(id);
  }

  while (visited.size < ids.length) {
    if (queue.length === 0) {
      const nextUnvisited = ids.find((id) => !visited.has(id));
      if (!nextUnvisited) break;
      queue.push(nextUnvisited);
    }
    const u = queue.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);
    const uRank = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if (!visited.has(v)) {
        rank.set(v, Math.max(rank.get(v) ?? 0, uRank + 1));
      }
      const nextIn = (remainingIn.get(v) ?? 1) - 1;
      remainingIn.set(v, nextIn);
      if (nextIn <= 0 && !visited.has(v)) {
        queue.push(v);
      }
    }
  }

  const layers = new Map<number, string[]>();
  for (const id of ids) {
    const r = rank.get(id) ?? 0;
    const list = layers.get(r) ?? [];
    list.push(id);
    layers.set(r, list);
  }

  const sortedRanks = Array.from(layers.keys()).sort((a, b) => a - b);
  const maxCols = Math.max(...Array.from(layers.values()).map((l) => l.length), 1);
  const maxWidth = maxCols * NODE_WIDTH + (maxCols - 1) * H_SPACING;

  sortedRanks.forEach((r, rowIdx) => {
    const row = layers.get(r) ?? [];
    const rowWidth = row.length * NODE_WIDTH + (row.length - 1) * H_SPACING;
    const startX = (maxWidth - rowWidth) / 2;
    const y = rowIdx * (getNodeHeightForLayer(zoomLayer) + V_SPACING);
    row.forEach((id, colIdx) => {
      posMap.set(id, {
        x: Math.round(startX + colIdx * (NODE_WIDTH + H_SPACING)),
        y: Math.round(y),
      });
    });
  });

  return posMap;
}

interface CausalDagCanvasProps {
  ontology: KnowledgeOntology;
  heightClass?: string;
  onNodePick?: (entityId: string) => void;
  onAskNode?: (entity: OntologyEntity) => void;
}

export default function CausalDagCanvas({
  ontology,
  heightClass = "h-[540px]",
  onNodePick,
  onAskNode,
}: CausalDagCanvasProps) {
  const {
    zoomLayer,
    setZoomLayer,
    focusedEntityIds,
    selectedEntityId,
    setSelectedEntityId,
    activeScenarioId,
    guessPhase,
    guessedEntityId,
    submitGuess,
  } = useOntologyStore();

  const rfInstanceRef = useRef<ReactFlowInstance<Node<OntologyNodeData>, Edge> | null>(null);
  const [nodeMarks, setNodeMarks] = useState<Record<string, NodeMarkStatus>>(() =>
    loadNodeMarksForSlug(ontology.slug)
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setNodeMarks(loadNodeMarksForSlug(ontology.slug));
    });
    return () => window.cancelAnimationFrame(id);
  }, [ontology.slug]);

  const activeScenario = useMemo(
    () => ontology.scenarios.find((s) => s.id === activeScenarioId) ?? null,
    [ontology.scenarios, activeScenarioId]
  );

  const visibleEntities = useMemo(
    () => ontology.entities.filter((e) => (e.layer ?? 0) <= zoomLayer),
    [ontology.entities, zoomLayer]
  );

  const visibleIds = useMemo(
    () => new Set(visibleEntities.map((e) => e.id)),
    [visibleEntities]
  );

  const visibleRelations = useMemo(
    () =>
      ontology.relations.filter(
        (r) => visibleIds.has(r.from) && visibleIds.has(r.to)
      ),
    [ontology.relations, visibleIds]
  );

  const [rfNodes, setRfNodes] = useState<Node<OntologyNodeData>[]>([]);
  const [rfEdges, setRfEdges] = useState<Edge[]>([]);

  useEffect(() => {
    let cancelled = false;
    const focusedSet = new Set([
      ...focusedEntityIds,
      ...(activeScenario?.highlightEntityIds ?? []),
    ]);
    const hideBrokenWhileGuessing = guessPhase === "waiting";
    const brokenSet = new Set(
      hideBrokenWhileGuessing ? [] : activeScenario?.brokenEntityIds ?? []
    );
    const addedRelSet = new Set(activeScenario?.addedRelationIds ?? []);

    const buildEdges = (): Edge[] =>
      visibleRelations.map((r, idx) => {
        const edgeId = r.id || `${r.from}-${r.predicate}-${r.to}-${idx}`;
        const styleCfg = PREDICATE_EDGE_STYLE[r.predicate];
        const isAdded = addedRelSet.has(edgeId);
        const showEdgeLabel =
          isAdded ||
          focusedSet.has(r.from) ||
          focusedSet.has(r.to) ||
          selectedEntityId === r.from ||
          selectedEntityId === r.to;

        return {
          id: edgeId,
          source: r.from,
          target: r.to,
          label: showEdgeLabel ? r.label || styleCfg.label : undefined,
          animated: isAdded || Boolean(r.isFeedbackLoop),
          style: {
            stroke: isAdded ? "#0ea5e9" : styleCfg.stroke,
            strokeWidth: isAdded ? 2.5 : 1.75,
            strokeDasharray: styleCfg.dash,
          },
          labelStyle: { fontSize: 10, fill: "#475569", fontWeight: 500 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isAdded ? "#0ea5e9" : styleCfg.stroke,
          },
        };
      });

    const posMap = computeTopDownDagPositions(
      visibleEntities,
      visibleRelations,
      zoomLayer
    );
    const nextEdges = buildEdges();
    const nextNodes = visibleEntities.map((entity, idx) => ({
      id: entity.id,
      type: "ontologyNode",
      position: posMap.get(entity.id) ?? {
        x: (idx % 2) * 280,
        y: Math.floor(idx / 2) * 145,
      },
      data: {
        entity,
        zoomLayer,
        markStatus: nodeMarks[entity.id] ?? "none",
        isFocused: focusedSet.has(entity.id),
        isBroken: brokenSet.has(entity.id),
        isGuessed: guessedEntityId === entity.id && !brokenSet.has(entity.id),
        isSelected: selectedEntityId === entity.id,
      },
    }));
    const id = window.requestAnimationFrame(() => {
      setRfEdges(nextEdges);
      setRfNodes(nextNodes);
    });
    return () => window.cancelAnimationFrame(id);

    // 等待 React Flow 完成节点测量后再居中缩放，确保 100% 不裁切
    const timer = setTimeout(() => {
      if (!cancelled) {
        rfInstanceRef.current?.fitView({ padding: 0.16, duration: 220 });
      }
    }, 50);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    visibleEntities,
    visibleRelations,
    zoomLayer,
    nodeMarks,
    focusedEntityIds,
    selectedEntityId,
    guessedEntityId,
    guessPhase,
    activeScenario,
  ]);

  const selectedEntity = useMemo(
    () => ontology.entities.find((e) => e.id === selectedEntityId) ?? null,
    [ontology.entities, selectedEntityId]
  );

  const handleCardSelect = (entityId: string) => {
    setSelectedEntityId(entityId);
    if (guessPhase === "waiting") {
      submitGuess(entityId);
      const expectedBrokenId =
        activeScenario?.expectedBrokenId || activeScenario?.brokenEntityIds[0] || "";
      try {
        void fetch("/api/blog/telemetry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: ontology.slug,
            eventType: "guess_result",
            guessedNodeId: entityId,
            actualNodeId: expectedBrokenId,
            skipped: false,
          }),
        });
      } catch {
        /* ignore */
      }
    }
    onNodePick?.(entityId);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* 顶部控制栏：展开层级与图例 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-slate-500" />
          <span className="font-semibold text-slate-700 mr-1">展开层级</span>
          {([0, 1, 2] as const).map((layer) => {
            const labels = {
              0: "主干脉络",
              1: "含关键细节",
              2: "全部节点",
            };
            return (
              <button
                key={layer}
                type="button"
                onClick={() => setZoomLayer(layer)}
                className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                  zoomLayer === layer
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {labels[layer]}
              </button>
            );
          })}
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-500" /> 客观事实
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> 实战经验
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> 待验证假设
          </span>
        </div>
      </div>

      {/* 桌面端自上而下自适应居中画布 */}
      <div className={`hidden md:block w-full ${heightClass} bg-slate-50/40`}>
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.35}
          fitViewOptions={{ padding: 0.16 }}
          onInit={(instance) => {
            rfInstanceRef.current = instance;
          }}
          onNodeClick={(_, node) => handleCardSelect(node.id)}
        >
          <Background gap={18} size={1} color="#e2e8f0" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {/* 移动端原生竖向卡片流（杜绝拖拽劫持页面下滑） */}
      <div className="md:hidden divide-y divide-slate-100 p-3 space-y-2">
        {visibleEntities.map((entity) => {
          const badge = PLAIN_ROLE_BADGE[entity.type];
          const isFocused = focusedEntityIds.includes(entity.id);
          const isBroken =
            guessPhase !== "waiting" &&
            activeScenario?.brokenEntityIds.includes(entity.id);
          const isGuessed = guessedEntityId === entity.id && !isBroken;
          return (
            <button
              key={entity.id}
              type="button"
              onClick={() => handleCardSelect(entity.id)}
              className={`w-full text-left rounded-xl border p-3 transition-colors ${
                isBroken
                  ? "border-rose-400 bg-rose-50"
                  : isGuessed
                    ? "border-dashed border-amber-400 bg-amber-50"
                    : isFocused
                      ? "border-sky-400 bg-sky-50/50"
                      : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                  {badge.label}
                </span>
                <span className="text-[11px] text-slate-400">
                  {isBroken
                    ? "实际失控点"
                    : isGuessed
                      ? "你的直觉预判"
                      : EPISTEMIC_STYLE[entity.epistemicStatus].label}
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-900">{entity.label}</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{entity.summary}</p>
            </button>
          );
        })}
      </div>

      {/* 选中节点详情条 */}
      {selectedEntity && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
              <span>{selectedEntity.label}</span>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-700">
                {EPISTEMIC_STYLE[selectedEntity.epistemicStatus].label}
              </span>
              {onAskNode && (
                <button
                  type="button"
                  onClick={() => onAskNode(selectedEntity)}
                  className="rounded-md bg-sky-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-sky-700 cursor-pointer"
                >
                  追问 AI 这个节点
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const next = nodeMarks[selectedEntity.id] === "applied" ? "none" : "applied";
                  setNodeMarks(saveNodeMarkForSlug(ontology.slug, selectedEntity.id, next));
                }}
                className={`rounded-md px-2 py-0.5 text-[10px] font-medium border cursor-pointer ${
                  nodeMarks[selectedEntity.id] === "applied"
                    ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-emerald-50"
                }`}
              >
                ✓ 已用上
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = nodeMarks[selectedEntity.id] === "question" ? "none" : "question";
                  setNodeMarks(saveNodeMarkForSlug(ontology.slug, selectedEntity.id, next));
                }}
                className={`rounded-md px-2 py-0.5 text-[10px] font-medium border cursor-pointer ${
                  nodeMarks[selectedEntity.id] === "question"
                    ? "border-amber-500 bg-amber-100 text-amber-900"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-amber-50"
                }`}
              >
                ? 留个问号
              </button>
            </div>
            <p className="mt-1 text-slate-600 leading-relaxed">{selectedEntity.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedEntityId(null)}
            className="text-slate-400 hover:text-slate-700 shrink-0"
            aria-label="关闭节点详情"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

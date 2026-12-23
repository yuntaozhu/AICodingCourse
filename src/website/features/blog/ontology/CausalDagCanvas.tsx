import { useEffect, useMemo, useState } from "react";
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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import ELK from "elkjs/lib/elk.bundled.js";
import { Layers, X } from "lucide-react";
import type {
  EpistemicStatus,
  KnowledgeOntology,
  OntologyEntity,
  OntologyEntityType,
  OntologyPredicate,
} from "@/data/ontology/schema";
import { useOntologyStore } from "./ontologyStore";

const ENTITY_TYPE_BADGE: Record<OntologyEntityType, { label: string; cls: string }> = {
  question: { label: "问题", cls: "bg-violet-100 text-violet-800" },
  claim: { label: "主张", cls: "bg-sky-100 text-sky-800" },
  evidence: { label: "实证", cls: "bg-emerald-100 text-emerald-800" },
  mechanism: { label: "机制", cls: "bg-indigo-100 text-indigo-800" },
  parameter: { label: "参数", cls: "bg-amber-100 text-amber-800" },
  constraint: { label: "约束", cls: "bg-rose-100 text-rose-800" },
};

const EPISTEMIC_STYLE: Record<EpistemicStatus, { label: string; border: string }> = {
  fact: { label: "客观事实", border: "border-sky-400 bg-white" },
  verified_experience: { label: "已验证经验", border: "border-emerald-400 bg-emerald-50/40" },
  hypothesis: { label: "待证猜想", border: "border-dashed border-amber-400 bg-amber-50/40" },
};

const PREDICATE_EDGE_STYLE: Record<
  OntologyPredicate,
  { stroke: string; dash?: string; label: string }
> = {
  causes: { stroke: "#0284c7", label: "驱动" },
  supports: { stroke: "#059669", label: "支撑" },
  constrains: { stroke: "#d97706", dash: "6 4", label: "约束" },
  opposes: { stroke: "#dc2626", dash: "4 3", label: "反驳" },
  trades_off: { stroke: "#ea580c", dash: "5 3", label: "权衡" },
  depends_on: { stroke: "#64748b", label: "依赖" },
};

interface OntologyNodeData extends Record<string, unknown> {
  entity: OntologyEntity;
  isFocused: boolean;
  isBroken: boolean;
  isSelected: boolean;
}

function OntologyCustomNode({ data }: NodeProps<Node<OntologyNodeData>>) {
  const { entity, isFocused, isBroken, isSelected } = data;
  const badge = ENTITY_TYPE_BADGE[entity.type];
  const epistemic = EPISTEMIC_STYLE[entity.epistemicStatus];

  return (
    <div
      className={`w-[210px] rounded-xl border-2 px-3 py-2.5 shadow-sm transition-all ${
        isBroken
          ? "border-rose-500 bg-rose-50 opacity-75"
          : epistemic.border
      } ${
        isFocused || isSelected
          ? "ring-2 ring-sky-500 ring-offset-2 shadow-md"
          : ""
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-slate-400 !w-2 !h-2" />
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
          {badge.label}
        </span>
        <span className="text-[10px] text-slate-500">{epistemic.label}</span>
      </div>
      <div
        className={`text-xs font-semibold leading-snug ${
          isBroken ? "line-through text-rose-700" : "text-slate-900"
        }`}
      >
        {entity.label}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-slate-400 !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { ontologyNode: OntologyCustomNode };
const elk = new ELK();

interface CausalDagCanvasProps {
  ontology: KnowledgeOntology;
  heightClass?: string;
}

export default function CausalDagCanvas({
  ontology,
  heightClass = "h-[480px]",
}: CausalDagCanvasProps) {
  const {
    zoomLayer,
    setZoomLayer,
    focusedEntityIds,
    selectedEntityId,
    setSelectedEntityId,
    activeScenarioId,
  } = useOntologyStore();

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
    const brokenSet = new Set(activeScenario?.brokenEntityIds ?? []);
    const addedRelSet = new Set(activeScenario?.addedRelationIds ?? []);

    const buildEdges = (): Edge[] =>
      visibleRelations.map((r, idx) => {
        const edgeId = r.id || `${r.from}-${r.predicate}-${r.to}-${idx}`;
        const styleCfg = PREDICATE_EDGE_STYLE[r.predicate];
        const isAdded = addedRelSet.has(edgeId);
        return {
          id: edgeId,
          source: r.from,
          target: r.to,
          label: r.label || styleCfg.label,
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

    const fallbackNodes = (): Node<OntologyNodeData>[] =>
      visibleEntities.map((entity, idx) => ({
        id: entity.id,
        type: "ontologyNode",
        position: { x: (idx % 3) * 260, y: Math.floor(idx / 3) * 120 },
        data: {
          entity,
          isFocused: focusedSet.has(entity.id),
          isBroken: brokenSet.has(entity.id),
          isSelected: selectedEntityId === entity.id,
        },
      }));

    setRfEdges(buildEdges());
    setRfNodes(fallbackNodes());

    elk
      .layout({
        id: "root",
        layoutOptions: {
          "elk.algorithm": "layered",
          "elk.direction": "RIGHT",
          "elk.spacing.nodeNode": "36",
          "elk.layered.spacing.nodeNodeBetweenLayers": "68",
        },
        children: visibleEntities.map((e) => ({
          id: e.id,
          width: 215,
          height: 76,
        })),
        edges: visibleRelations.map((r, idx) => ({
          id: r.id || `e-${idx}`,
          sources: [r.from],
          targets: [r.to],
        })),
      })
      .then((layout) => {
        if (cancelled) return;
        const posMap = new Map(
          (layout.children || []).map((c) => [c.id, { x: c.x ?? 0, y: c.y ?? 0 }])
        );
        setRfNodes(
          visibleEntities.map((entity, idx) => ({
            id: entity.id,
            type: "ontologyNode",
            position: posMap.get(entity.id) ?? {
              x: (idx % 3) * 260,
              y: Math.floor(idx / 3) * 120,
            },
            data: {
              entity,
              isFocused: focusedSet.has(entity.id),
              isBroken: brokenSet.has(entity.id),
              isSelected: selectedEntityId === entity.id,
            },
          }))
        );
      })
      .catch(() => {
        /* retain fallback grid layout */
      });

    return () => {
      cancelled = true;
    };
  }, [
    visibleEntities,
    visibleRelations,
    focusedEntityIds,
    selectedEntityId,
    activeScenario,
  ]);

  const selectedEntity = useMemo(
    () => ontology.entities.find((e) => e.id === selectedEntityId) ?? null,
    [ontology.entities, selectedEntityId]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* 顶部控制栏：L0/L1/L2 语义缩放与图例 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-1.5">
          <Layers className="h-4 w-4 text-slate-500" />
          <span className="font-semibold text-slate-700 mr-1">语义缩放</span>
          {([0, 1, 2] as const).map((layer) => {
            const labels = {
              0: "L0 骨架",
              1: "L1 机制",
              2: "L2 全量证据",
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
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> 已验证经验
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> 待证猜想
          </span>
        </div>
      </div>

      {/* 桌面端交互式 React Flow 画布 */}
      <div className={`hidden md:block w-full ${heightClass} bg-slate-50/40`}>
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          onNodeClick={(_, node) => setSelectedEntityId(node.id)}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={18} size={1} color="#e2e8f0" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      {/* 移动端响应降级：纵向卡片流，避免微信/手机端拖拽手势冲突 */}
      <div className="md:hidden divide-y divide-slate-100 p-3 space-y-2">
        {visibleEntities.map((entity) => {
          const badge = ENTITY_TYPE_BADGE[entity.type];
          const isFocused = focusedEntityIds.includes(entity.id);
          return (
            <button
              key={entity.id}
              type="button"
              onClick={() => setSelectedEntityId(entity.id)}
              className={`w-full text-left rounded-xl border p-3 transition-colors ${
                isFocused
                  ? "border-sky-400 bg-sky-50/50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                  {badge.label}
                </span>
                <span className="text-[11px] text-slate-400">
                  {EPISTEMIC_STYLE[entity.epistemicStatus].label}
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
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <span>{selectedEntity.label}</span>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-700">
                {EPISTEMIC_STYLE[selectedEntity.epistemicStatus].label}
              </span>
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

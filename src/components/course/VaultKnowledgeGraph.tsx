import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import {
  AlertTriangle,
  ExternalLink,
  Network,
  Plus,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { PersonalVaultItem } from "@/data/personalVaultStore";
import { buildVaultGraphData, type VaultGraphNode } from "@/data/vaultGraph";

interface VaultKnowledgeGraphProps {
  items: PersonalVaultItem[];
  selectedItemId?: string;
  onSelectItem: (id: string) => void;
  onOpenItem: (id: string) => void;
  onCreateNoteFromLink: (title: string) => void;
}

interface SimNode extends d3.SimulationNodeDatum, VaultGraphNode {}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  id: string;
  broken: boolean;
}

const MODULE_COLORS: Record<string, string> = {
  M1: "#0284c7",
  M2: "#0d9488",
  M3: "#2563eb",
  M4: "#7c3aed",
  M5: "#db2777",
  M6: "#d97706",
  M7: "#059669",
  M8: "#4f46e5",
  M9: "#e11d48",
  M10: "#0891b2",
  M11: "#65a30d",
  M12: "#9333ea",
  M13: "#ea580c",
  General: "#475569",
};

function getNodeColor(node: VaultGraphNode): string {
  if (node.kind === "broken") return "#e11d48";
  return MODULE_COLORS[node.moduleCode] || "#0284c7";
}

function getNodeRadius(node: VaultGraphNode): number {
  if (node.kind === "broken") return 11;
  const degree = node.inDegree + node.outDegree;
  return Math.min(26, 12 + degree * 2.2);
}

export default function VaultKnowledgeGraph({
  items,
  selectedItemId,
  onSelectItem,
  onOpenItem,
  onCreateNoteFromLink,
}: VaultKnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showBrokenTargets, setShowBrokenTargets] = useState(true);
  const [focusedNode, setFocusedNode] = useState<VaultGraphNode | null>(null);

  const availableModules = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (!item.archived) set.add(item.moduleCode || "General");
    }
    return Array.from(set).sort();
  }, [items]);

  const graphData = useMemo(
    () =>
      buildVaultGraphData(items, {
        moduleFilter,
        includeBrokenTargets: showBrokenTargets,
      }),
    [items, moduleFilter, showBrokenTargets]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 880;
    const height = 520;

    const svg = d3.select(svgEl);
    svg.selectAll("*").remove();

    if (graphData.nodes.length === 0) return;

    const defs = svg.append("defs");
    defs
      .append("marker")
      .attr("id", "vault-arrow-solid")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 20)
      .attr("refY", 0)
      .attr("markerWidth", 5)
      .attr("markerHeight", 5)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#94a3b8");

    defs
      .append("marker")
      .attr("id", "vault-arrow-broken")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 18)
      .attr("refY", 0)
      .attr("markerWidth", 5)
      .attr("markerHeight", 5)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#fb7185");

    const rootG = svg.append("g");

    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3])
      .on("zoom", (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        rootG.attr("transform", event.transform.toString());
      });

    zoomBehaviorRef.current = zoomBehavior;
    svg.call(zoomBehavior);

    const simNodes: SimNode[] = graphData.nodes.map((n) => ({ ...n }));
    const simLinks: SimLink[] = graphData.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      broken: e.broken,
    }));

    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .force(
        "link",
        d3
          .forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance((l) => (l.broken ? 90 : 120))
      )
      .force("charge", d3.forceManyBody<SimNode>().strength(-280))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force(
        "collide",
        d3.forceCollide<SimNode>((d) => getNodeRadius(d) + 18)
      );

    const linkSelection = rootG
      .append("g")
      .attr("stroke-linecap", "round")
      .selectAll<SVGLineElement, SimLink>("line")
      .data(simLinks)
      .join("line")
      .attr("stroke", (d) => (d.broken ? "#fda4af" : "#cbd5e1"))
      .attr("stroke-width", (d) => (d.broken ? 1.5 : 1.75))
      .attr("stroke-dasharray", (d) => (d.broken ? "4 3" : null))
      .attr("marker-end", (d) =>
        d.broken ? "url(#vault-arrow-broken)" : "url(#vault-arrow-solid)"
      );

    const nodeGroup = rootG
      .append("g")
      .selectAll<SVGGElement, SimNode>("g")
      .data(simNodes)
      .join("g")
      .style("cursor", "pointer");

    const dragBehavior = d3
      .drag<SVGGElement, SimNode>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeGroup.call(dragBehavior);

    // Outer dashed ring for orphan notes or selected note
    nodeGroup
      .filter((d) => d.isOrphan || d.id === selectedItemId)
      .append("circle")
      .attr("r", (d) => getNodeRadius(d) + 5)
      .attr("fill", "none")
      .attr("stroke", (d) => (d.id === selectedItemId ? "#0284c7" : "#f59e0b"))
      .attr("stroke-width", (d) => (d.id === selectedItemId ? 2.5 : 1.8))
      .attr("stroke-dasharray", (d) => (d.id === selectedItemId ? null : "4 3"));

    nodeGroup
      .append("circle")
      .attr("r", (d) => getNodeRadius(d))
      .attr("fill", (d) => (d.kind === "broken" ? "#fff1f2" : getNodeColor(d)))
      .attr("stroke", (d) => (d.kind === "broken" ? "#e11d48" : "#ffffff"))
      .attr("stroke-width", (d) => (d.kind === "broken" ? 1.8 : 2))
      .attr("stroke-dasharray", (d) => (d.kind === "broken" ? "3 2" : null))
      .attr("opacity", (d) => {
        if (!normalizedQuery) return 1;
        const matched =
          d.title.toLowerCase().includes(normalizedQuery) ||
          d.tags.some((t) => t.toLowerCase().includes(normalizedQuery));
        return matched ? 1 : 0.22;
      });

    nodeGroup
      .append("text")
      .text((d) => (d.title.length > 18 ? `${d.title.slice(0, 17)}…` : d.title))
      .attr("x", 0)
      .attr("y", (d) => getNodeRadius(d) + 14)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", (d) => (d.id === selectedItemId ? "700" : "500"))
      .attr("fill", (d) => (d.kind === "broken" ? "#be123c" : "#334155"))
      .attr("opacity", (d) => {
        if (!normalizedQuery) return 0.95;
        return d.title.toLowerCase().includes(normalizedQuery) ? 1 : 0.25;
      });

    nodeGroup.on("click", (_event, d) => {
      setFocusedNode(d);
      if (d.kind === "note") {
        onSelectItem(d.id);
      }
    });

    nodeGroup.on("dblclick", (_event, d) => {
      if (d.kind === "note") {
        onOpenItem(d.id);
      } else {
        onCreateNoteFromLink(d.title);
      }
    });

    simulation.on("tick", () => {
      linkSelection
        .attr("x1", (d) => (typeof d.source === "object" ? d.source.x ?? 0 : 0))
        .attr("y1", (d) => (typeof d.source === "object" ? d.source.y ?? 0 : 0))
        .attr("x2", (d) => (typeof d.target === "object" ? d.target.x ?? 0 : 0))
        .attr("y2", (d) => (typeof d.target === "object" ? d.target.y ?? 0 : 0));

      nodeGroup.attr("transform", (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [graphData, normalizedQuery, selectedItemId, onSelectItem, onOpenItem, onCreateNoteFromLink]);

  const handleZoom = (factor: number) => {
    const svgEl = svgRef.current;
    const zb = zoomBehaviorRef.current;
    if (!svgEl || !zb) return;
    d3.select(svgEl).transition().duration(220).call(zb.scaleBy, factor);
  };

  const handleResetZoom = () => {
    const svgEl = svgRef.current;
    const zb = zoomBehaviorRef.current;
    if (!svgEl || !zb) return;
    d3.select(svgEl).transition().duration(250).call(zb.transform, d3.zoomIdentity);
  };

  const focusedItem = useMemo(() => {
    if (!focusedNode || focusedNode.kind !== "note") return null;
    return items.find((i) => i.id === focusedNode.id) || null;
  }, [focusedNode, items]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Network className="w-4 h-4 text-sky-600" />
            <span>双链知识图谱</span>
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 tabular-nums">
            节点 {graphData.stats.noteCount} / 连线 {graphData.stats.edgeCount}
          </span>
          {graphData.stats.orphanCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium tabular-nums">
              孤岛 {graphData.stats.orphanCount}
            </span>
          )}
          {graphData.stats.brokenTargetCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-medium tabular-nums">
              断链 {graphData.stats.brokenTargetCount}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="高亮节点标题或标签..."
              className="pl-7 pr-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 w-44 focus:outline-none focus:border-sky-500"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            aria-label="按模块筛选知识图谱"
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700"
          >
            <option value="all">全部模块</option>
            {availableModules.map((mod) => (
              <option key={mod} value={mod}>
                {mod}
              </option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none px-2">
            <input
              type="checkbox"
              checked={showBrokenTargets}
              onChange={(e) => setShowBrokenTargets(e.target.checked)}
              className="rounded border-slate-300 text-rose-600"
            />
            <span>显示断链目标</span>
          </label>

          <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => handleZoom(1.25)}
              className="p-1.5 hover:bg-slate-100 text-slate-600 cursor-pointer"
              title="放大"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.8)}
              className="p-1.5 hover:bg-slate-100 text-slate-600 cursor-pointer border-l border-slate-200"
              title="缩小"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetZoom}
              className="p-1.5 hover:bg-slate-100 text-slate-600 cursor-pointer border-l border-slate-200"
              title="重置视图"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:18px_18px] min-h-[460px]">
          {graphData.nodes.length === 0 ? (
            <div className="h-[460px] flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Network className="w-8 h-8 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">当前筛选条件下暂无图谱节点</p>
              <p className="text-xs text-slate-500 max-w-md">
                在笔记正文中用 <code className="font-mono bg-slate-100 px-1 rounded">[[概念名称]]</code> 建立双向链接，这里会自动呈现知识拓扑与孤岛状态。
              </p>
            </div>
          ) : (
            <svg
              ref={svgRef}
              viewBox="0 0 880 520"
              className="w-full h-[460px] sm:h-[520px] block select-none"
            />
          )}

          {/* Legend */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur border border-slate-200 text-[11px] text-slate-600 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600 inline-block" />
              <span>已有笔记（大小反映引用度）</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-dashed border-amber-500 inline-block" />
              <span>孤岛笔记</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-50 border border-dashed border-rose-600 inline-block" />
              <span>断链目标（双击新建）</span>
            </span>
          </div>
        </div>

        {/* Right Inspector */}
        <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 p-4 bg-slate-50/50 space-y-3">
          {!focusedNode ? (
            <div className="space-y-2 text-xs text-slate-600">
              <h3 className="text-sm font-bold text-slate-900">图谱交互说明</h3>
              <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
                <li>单击任意节点查看详情，双击已有笔记直接进入编辑器。</li>
                <li>拖拽节点可调整局部布局，滚轮或右上角按钮支持缩放。</li>
                <li>红色虚线节点代表尚未创建的 <code className="font-mono">[[双链目标]]</code>，点击即可一键补全。</li>
              </ul>
            </div>
          ) : focusedNode.kind === "broken" ? (
            <div className="space-y-3 text-xs">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>未创建的概念节点（断链）</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{focusedNode.title}</h3>
              <p className="text-slate-600 leading-relaxed">
                有 {focusedNode.inDegree} 条笔记通过 <code className="font-mono">[[{focusedNode.title}]]</code> 引用了该概念，但知识库中尚未建立对应条目。
              </p>
              <button
                type="button"
                onClick={() => onCreateNoteFromLink(focusedNode.title)}
                className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>立即新建「{focusedNode.title}」笔记</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 font-mono font-semibold">
                  {focusedNode.moduleCode}
                </span>
                {focusedNode.isOrphan && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-medium">
                    孤岛笔记
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {focusedNode.title}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-[11px] text-slate-500">被引用 (入度)</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {focusedNode.inDegree}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                  <div className="text-[11px] text-slate-500">引用他人 (出度)</div>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    {focusedNode.outDegree}
                  </div>
                </div>
              </div>
              {focusedItem && (
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-slate-700 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {focusedItem.personalNotes.trim() ||
                    focusedItem.sourceSnapshot.slice(0, 220) ||
                    "暂无正文内容，点击下方按钮前往编辑。"}
                </div>
              )}
              <button
                type="button"
                onClick={() => onOpenItem(focusedNode.id)}
                className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>在编辑器中打开</span>
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

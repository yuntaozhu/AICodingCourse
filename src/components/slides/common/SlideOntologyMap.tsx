import { useEffect, useMemo, useState } from "react";
import { MultiDirectedGraph } from "graphology";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  GitBranch,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { compileOntologyToObsidianMarkdown } from "@/data/ontology/compiler";
import { loadModuleOntology } from "@/data/ontology/loader";
import type { KnowledgeOntology, OntologyEntity } from "@/data/ontology/schema";

interface SlideOntologyMapProps {
  moduleId: string;
  title?: string;
}

const NODE_FILL: Record<string, string> = {
  question: "#311022",
  claim: "#1e1b4b",
  evidence: "#052e2b",
  mechanism: "#082f49",
  constraint: "#064e3b",
  parameter: "#2e1065",
};

const NODE_STROKE: Record<string, string> = {
  question: "#fb7185",
  claim: "#818cf8",
  evidence: "#2dd4bf",
  mechanism: "#38bdf8",
  constraint: "#34d399",
  parameter: "#c084fc",
};

/**
 * 专为 Reveal.js 16:9 幻灯片打造的轻量 SVG 本体因果图：
 * 使用 graphology 计算故障节点的下游传导半径，配合 motion 展示正常流 vs 击穿流双态脉冲。
 */
export default function SlideOntologyMap({ moduleId, title }: SlideOntologyMapProps) {
  const [ontology, setOntology] = useState<KnowledgeOntology | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [faultMode, setFaultMode] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void loadModuleOntology(moduleId)
      .then((ont) => {
        if (!cancelled && ont) {
          setOntology(ont);
          setSelectedId(ont.entities[0]?.id ?? null);
          setFaultMode(false);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  const layout = useMemo(() => {
    if (!ontology) return { nodes: [], edges: [], impactSet: new Set<string>() };

    // 用 graphology 构建有向图并计算分层与故障传导集
    const graph = new MultiDirectedGraph();
    for (const e of ontology.entities) {
      if (!graph.hasNode(e.id)) graph.addNode(e.id, e);
    }
    for (const r of ontology.relations) {
      if (graph.hasNode(r.from) && graph.hasNode(r.to)) {
        graph.addDirectedEdge(r.from, r.to, r);
      }
    }

    const byLayer = new Map<number, OntologyEntity[]>();
    for (const e of ontology.entities) {
      const layer = e.layer ?? 0;
      const arr = byLayer.get(layer) ?? [];
      arr.push(e);
      byLayer.set(layer, arr);
    }

    const layers = Array.from(byLayer.keys()).sort((a, b) => a - b);
    const width = 580;
    const height = 310;
    const xStep = layers.length > 1 ? (width - 170) / (layers.length - 1) : 0;

    const posMap = new Map<string, { x: number; y: number }>();
    const nodes = ontology.entities.map((e) => {
      const layer = e.layer ?? 0;
      const layerIdx = layers.indexOf(layer);
      const siblings = byLayer.get(layer) ?? [e];
      const sibIdx = siblings.findIndex((s) => s.id === e.id);
      const x = 85 + layerIdx * xStep;
      const yStep = height / (siblings.length + 1);
      const y = yStep * (sibIdx + 1);
      posMap.set(e.id, { x, y });
      return { ...e, x, y };
    });

    const scenario = ontology.scenarios[0];
    const brokenIds = new Set(scenario?.brokenEntityIds ?? []);
    const impactSet = new Set<string>(brokenIds);
    if (faultMode) {
      const queue = [...brokenIds];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        if (!graph.hasNode(cur)) continue;
        graph.forEachOutNeighbor(cur, (nbr) => {
          if (!impactSet.has(nbr)) {
            impactSet.add(nbr);
            queue.push(nbr);
          }
        });
      }
    }

    const edges = ontology.relations
      .map((r, idx) => {
        const fromPos = posMap.get(r.from);
        const toPos = posMap.get(r.to);
        if (!fromPos || !toPos) return null;
        const isHot = faultMode && impactSet.has(r.from) && impactSet.has(r.to);
        return {
          id: `${r.from}-${r.to}-${idx}`,
          from: r.from,
          to: r.to,
          label: r.label,
          x1: fromPos.x,
          y1: fromPos.y,
          x2: toPos.x,
          y2: toPos.y,
          isHot,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return { nodes, edges, impactSet };
  }, [ontology, faultMode]);

  if (!ontology) return null;

  const scenario = ontology.scenarios[0];
  const activeEntity =
    ontology.entities.find((e) => e.id === selectedId) ?? ontology.entities[0];

  const handleCopyObsidian = async () => {
    const md = compileOntologyToObsidianMarkdown(ontology, title || moduleId.toUpperCase());
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* 左侧 7 列：双态脉冲 SVG 因果图 */}
      <div className="lg:col-span-7 rounded-xl border border-white/15 bg-[#060913] p-3 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300">
            <GitBranch className="w-3.5 h-3.5" />
            <span>{ontology.slug.toUpperCase()} 因果本体图</span>
          </div>
          <div className="flex items-center gap-2">
            {scenario && (
              <button
                type="button"
                onClick={() => setFaultMode((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                  faultMode
                    ? "bg-rose-500 text-white"
                    : "bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/30"
                }`}
              >
                {faultMode ? <RotateCcw className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span>{faultMode ? "恢复受控态" : "揭晓故障传导"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyObsidian}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-[11px] text-slate-200 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? "已复制双链" : "复制 Obsidian"}</span>
            </button>
          </div>
        </div>

        <svg viewBox="0 0 580 310" className="w-full h-[270px]" role="img" aria-label="课程因果本体图">
          <defs>
            <marker
              id={`arrow-ok-${moduleId}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
            <marker
              id={`arrow-hot-${moduleId}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
            </marker>
          </defs>

          {layout.edges.map((edge) => {
            const mx = (edge.x1 + edge.x2) / 2;
            const my = (edge.y1 + edge.y2) / 2 - 12;
            const stroke = edge.isHot ? "#fb7185" : "#38bdf8";
            return (
              <g key={edge.id}>
                <motion.line
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke={stroke}
                  strokeWidth={edge.isHot ? 2.6 : 1.7}
                  strokeDasharray="6 5"
                  markerEnd={`url(#${edge.isHot ? "arrow-hot" : "arrow-ok"}-${moduleId})`}
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -22 }}
                  transition={{ repeat: Infinity, duration: edge.isHot ? 0.9 : 1.8, ease: "linear" }}
                  opacity={0.85}
                />
                <rect
                  x={mx - 42}
                  y={my - 9}
                  width={84}
                  height={16}
                  rx={4}
                  fill="#0b1120"
                  stroke={edge.isHot ? "#fb7185" : "#1e293b"}
                  strokeWidth="0.8"
                />
                <text
                  x={mx}
                  y={my + 2}
                  textAnchor="middle"
                  fontSize="9"
                  fill={edge.isHot ? "#fda4af" : "#94a3b8"}
                >
                  {edge.label.slice(0, 10)}
                </text>
              </g>
            );
          })}

          {layout.nodes.map((node) => {
            const isBroken = faultMode && layout.impactSet.has(node.id);
            const isSelected = node.id === selectedId;
            const fill = isBroken ? "#4c0519" : NODE_FILL[node.type] ?? "#0f172a";
            const stroke = isBroken ? "#fb7185" : NODE_STROKE[node.type] ?? "#38bdf8";
            return (
              <g
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x={node.x - 68}
                  y={node.y - 24}
                  width={136}
                  height={48}
                  rx={10}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected || isBroken ? 2.4 : 1.4}
                />
                <text
                  x={node.x}
                  y={node.y - 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#f8fafc"
                >
                  {node.label.slice(0, 11)}
                </text>
                <text
                  x={node.x}
                  y={node.y + 13}
                  textAnchor="middle"
                  fontSize="9"
                  fill={isBroken ? "#fda4af" : "#94a3b8"}
                >
                  {isBroken ? "⚠ 故障受波及" : node.canonicalConceptId ?? node.type}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 右侧 5 列：节点详情 + 10 秒先猜 + 失效边界 */}
      <div className="lg:col-span-5 flex flex-col gap-2.5 text-xs">
        {activeEntity && (
          <div className="rounded-xl border border-cyan-500/30 bg-white/[0.04] p-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white text-sm">{activeEntity.label}</span>
              {activeEntity.canonicalConceptId && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-mono text-indigo-200">
                  {activeEntity.canonicalConceptId}
                </span>
              )}
            </div>
            <p className="text-slate-300 leading-relaxed">{activeEntity.summary}</p>
          </div>
        )}

        {scenario && (
          <div
            className={`rounded-xl border p-3 space-y-1.5 ${
              faultMode
                ? "border-rose-500/40 bg-rose-950/25"
                : "border-amber-500/35 bg-amber-950/20"
            }`}
          >
            <div className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>课堂先猜：{scenario.title}</span>
            </div>
            <p className="text-slate-200 leading-relaxed">
              {faultMode ? scenario.contrastExplanation : scenario.guessPrompt}
            </p>
          </div>
        )}

        {ontology.boundaries?.stopsWorkingWhen?.length ? (
          <div className="rounded-xl border border-white/15 bg-white/[0.03] p-3 space-y-1">
            <div className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>已知失效边界（stopsWorkingWhen）</span>
            </div>
            <ul className="space-y-1 text-slate-300">
              {ontology.boundaries.stopsWorkingWhen.slice(0, 2).map((item) => (
                <li key={item}>• {item.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, "")}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

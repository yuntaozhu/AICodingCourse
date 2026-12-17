import { useCallback, useMemo, useState } from "react";

export interface CausalNode {
  id: string;
  label: string;
}

export interface CausalEdge {
  from: string;
  to: string;
}

export interface CausalGraphSpec {
  nodes: CausalNode[];
  edges: CausalEdge[];
  treatFrom?: string;
  treatTo?: string;
  outcome?: string;
}

export interface CausalGraphProps {
  spec: CausalGraphSpec;
}

function layoutNodes(nodes: CausalNode[], width: number, height: number) {
  const n = nodes.length;
  return nodes.map((node, i) => ({
    ...node,
    x: 48 + (i / Math.max(1, n - 1)) * (width - 96),
    y: height / 2 + (i % 2 === 0 ? -22 : 22),
  }));
}

function edgeListAfterDo(edges: CausalEdge[], cut: Set<string>) {
  return edges.filter((e) => !cut.has(`${e.from}->${e.to}`));
}

function pathsFrom(
  start: string,
  target: string,
  edges: CausalEdge[],
  maxDepth = 8
): string[][] {
  const out = new Map<string, string[]>();
  for (const e of edges) {
    const list = out.get(e.from) || [];
    list.push(e.to);
    out.set(e.from, list);
  }
  const results: string[][] = [];
  const stack: { node: string; path: string[] }[] = [{ node: start, path: [start] }];
  while (stack.length) {
    const { node, path } = stack.pop()!;
    if (path.length > maxDepth) continue;
    if (node === target) {
      results.push(path);
      continue;
    }
    for (const next of out.get(node) || []) {
      if (path.includes(next)) continue;
      stack.push({ node: next, path: [...path, next] });
    }
  }
  return results;
}

export default function CausalGraph({ spec }: CausalGraphProps) {
  const { nodes, edges, treatFrom, treatTo, outcome } = spec;
  const [cutEdgeKey, setCutEdgeKey] = useState<string | null>(null);

  const toggleDo = useCallback((from: string, to: string) => {
    const key = `${from}->${to}`;
    setCutEdgeKey((prev) => (prev === key ? null : key));
  }, []);

  const cut = useMemo(() => {
    const s = new Set<string>();
    if (cutEdgeKey) s.add(cutEdgeKey);
    return s;
  }, [cutEdgeKey]);

  const activeEdges = useMemo(() => edgeListAfterDo(edges, cut), [edges, cut]);

  const activePaths = useMemo(() => {
    if (!treatFrom || !outcome) return [];
    return pathsFrom(treatFrom, outcome, activeEdges);
  }, [activeEdges, outcome, treatFrom]);

  const laidOut = layoutNodes(nodes, 520, 180);
  const byId = new Map(laidOut.map((n) => [n.id, n]));

  return (
    <div
      className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      data-explorable="causal"
    >
      <div className="border-b border-slate-200 px-4 py-3">
        <p className="text-sm font-semibold text-slate-900">因果图 · do() 干预</p>
        <p className="mt-1 text-xs text-slate-600">
          点击有向边模拟切断该机制（Pearl 式 do-演算教学示意），高亮路径会随之重算。
        </p>
      </div>
      <svg viewBox="0 0 520 180" className="w-full" role="img" aria-label="因果有向图">
        <defs>
          <marker
            id="causal-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L7,3 L0,6 Z" fill="rgb(100 116 139)" />
          </marker>
          <marker
            id="causal-arrow-active"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L7,3 L0,6 Z" fill="rgb(2 132 199)" />
          </marker>
        </defs>
        {activeEdges.map((e) => {
          const from = byId.get(e.from);
          const to = byId.get(e.to);
          if (!from || !to) return null;
          const key = `${e.from}->${e.to}`;
          const onPath =
            treatFrom &&
            outcome &&
            activePaths.some((p) => {
              for (let i = 0; i < p.length - 1; i += 1) {
                if (p[i] === e.from && p[i + 1] === e.to) return true;
              }
              return false;
            });
          return (
            <g key={key}>
              <line
                x1={from.x + 36}
                y1={from.y}
                x2={to.x - 36}
                y2={to.y}
                stroke={onPath ? "rgb(2 132 199)" : "rgb(148 163 184)"}
                strokeWidth={onPath ? 2.5 : 1.5}
                markerEnd={onPath ? "url(#causal-arrow-active)" : "url(#causal-arrow)"}
              />
              <line
                x1={from.x + 36}
                y1={from.y}
                x2={to.x - 36}
                y2={to.y}
                stroke="transparent"
                strokeWidth={14}
                className="cursor-pointer"
                onClick={() => toggleDo(e.from, e.to)}
              />
            </g>
          );
        })}
        {edges
          .filter((e) => cut.has(`${e.from}->${e.to}`))
          .map((e) => {
            const from = byId.get(e.from);
            const to = byId.get(e.to);
            if (!from || !to) return null;
            return (
              <text
                key={`cut-${e.from}-${e.to}`}
                x={(from.x + to.x) / 2}
                y={(from.y + to.y) / 2 - 8}
                className="fill-rose-600 text-[10px] font-semibold"
              >
                do(⊥)
              </text>
            );
          })}
        {laidOut.map((n) => (
          <g key={n.id}>
            <rect
              x={n.x - 40}
              y={n.y - 18}
              width={80}
              height={36}
              rx={8}
              fill={n.id === outcome ? "rgb(224 242 254)" : "rgb(248 250 252)"}
              stroke={n.id === treatFrom ? "rgb(2 132 199)" : "rgb(203 213 225)"}
              strokeWidth={n.id === treatFrom || n.id === outcome ? 2 : 1}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-medium"
            >
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-700">
        {cutEdgeKey ? (
          <span>
            已切断 <code className="font-mono text-rose-700">{cutEdgeKey}</code>
            {treatFrom && outcome ? (
              <>
                {" "}
                · 从「{treatFrom}」到结局「{outcome}」的活跃路径数：
                <strong className="ml-1">{activePaths.length}</strong>
              </>
            ) : null}
          </span>
        ) : (
          <span>点击边以施加 do()-切断，再次点击可撤销。</span>
        )}
        {treatTo ? (
          <span className="ml-2 text-slate-500">（参照边 {treatFrom} → {treatTo}）</span>
        ) : null}
      </div>
    </div>
  );
}
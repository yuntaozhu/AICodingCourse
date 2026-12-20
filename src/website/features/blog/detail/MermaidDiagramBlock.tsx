import { useMemo, useState } from "react";
import { Code2, Copy, Check } from "lucide-react";

interface MermaidDiagramBlockProps {
  code: string;
}

interface ParsedNode {
  id: string;
  label: string;
}

interface ParsedEdge {
  from: string;
  to: string;
  label?: string;
}

function parseMermaidFlowchart(raw: string): {
  direction: "LR" | "TD";
  nodes: ParsedNode[];
  edges: ParsedEdge[];
} | null {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("%%"));
  if (lines.length === 0) return null;

  const header = lines[0];
  const dirMatch = /^(?:flowchart|graph)\s+(LR|RL|TD|TB)\b/i.exec(header);
  if (!dirMatch) return null;

  const direction: "LR" | "TD" = dirMatch[1].toUpperCase() === "LR" ? "LR" : "TD";
  const nodeMap = new Map<string, string>();
  const edges: ParsedEdge[] = [];

  const registerNode = (token: string): string => {
    const clean = token.trim();
    const m = /^([A-Za-z0-9_-]+)\s*(?:\["([^"]+)"\]|\[([^\]]+)\]|\(([^)]+)\)|\{([^}]+)\})?$/.exec(clean);
    if (!m) {
      const id = clean.replace(/[^A-Za-z0-9_-]/g, "") || `n${nodeMap.size + 1}`;
      if (!nodeMap.has(id)) nodeMap.set(id, clean);
      return id;
    }
    const id = m[1];
    const label = (m[2] || m[3] || m[4] || m[5] || id).trim();
    if (!nodeMap.has(id) || label !== id) {
      nodeMap.set(id, label);
    }
    return id;
  };

  for (const line of lines.slice(1)) {
    const edgeMatch = /^(.+?)\s*(?:-->|-.->|==>)\s*(?:\|([^|]+)\|\s*)?(.+)$/.exec(line);
    if (edgeMatch) {
      const from = registerNode(edgeMatch[1]);
      const to = registerNode(edgeMatch[3]);
      edges.push({ from, to, label: edgeMatch[2]?.trim() });
    } else if (/^[A-Za-z0-9_-]+\s*[[({]/.test(line)) {
      registerNode(line);
    }
  }

  const nodes = Array.from(nodeMap.entries()).map(([id, label]) => ({ id, label }));
  if (nodes.length === 0) return null;
  return { direction, nodes, edges };
}

/** 零依赖 Mermaid 流程图渲染器（支持切换查看源码与复制） */
export default function MermaidDiagramBlock({ code }: MermaidDiagramBlockProps) {
  const [showSource, setShowSource] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseMermaidFlowchart(code), [code]);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(code).catch(() => null);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!parsed || showSource) {
    return (
      <div className="my-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-[11px]">
          <span className="font-mono text-slate-400">mermaid</span>
          <div className="flex items-center gap-2">
            {parsed && (
              <button
                type="button"
                onClick={() => setShowSource(false)}
                className="rounded px-2 py-0.5 text-sky-300 hover:bg-slate-800 cursor-pointer"
              >
                查看图表
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              {copied ? "已复制" : "复制"}
            </button>
          </div>
        </div>
        <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    );
  }

  const isLR = parsed.direction === "LR";
  const nodeW = 164;
  const nodeH = 44;
  const gap = isLR ? 48 : 34;
  const pad = 24;

  const positions = new Map<string, { x: number; y: number }>();
  parsed.nodes.forEach((n, idx) => {
    const x = isLR ? pad + idx * (nodeW + gap) : pad + 80;
    const y = isLR ? pad + 26 : pad + idx * (nodeH + gap);
    positions.set(n.id, { x, y });
  });

  const width = isLR
    ? Math.max(480, pad * 2 + parsed.nodes.length * (nodeW + gap) - gap)
    : 360;
  const height = isLR
    ? 140
    : Math.max(160, pad * 2 + parsed.nodes.length * (nodeH + gap) - gap);

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2 text-[11px] text-slate-600">
        <span className="font-mono font-semibold text-sky-800">Mermaid · 流程图</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSource(true)}
            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <Code2 className="h-3 w-3" />
            源码
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
            {copied ? "已复制" : "复制"}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto p-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto max-w-full min-w-[340px]">
          <defs>
            <marker id="mermaid-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
            </marker>
          </defs>
          {parsed.edges.map((edge, idx) => {
            const p1 = positions.get(edge.from);
            const p2 = positions.get(edge.to);
            if (!p1 || !p2) return null;
            const x1 = isLR ? p1.x + nodeW : p1.x + nodeW / 2;
            const y1 = isLR ? p1.y + nodeH / 2 : p1.y + nodeH;
            const x2 = isLR ? p2.x : p2.x + nodeW / 2;
            const y2 = isLR ? p2.y + nodeH / 2 : p2.y;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#64748B"
                  strokeWidth={1.6}
                  markerEnd="url(#mermaid-arrow)"
                />
                {edge.label && (
                  <text
                    x={mx}
                    y={my - 6}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px]"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}
          {parsed.nodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const shortLabel = node.label.length > 16 ? `${node.label.slice(0, 15)}…` : node.label;
            return (
              <g key={node.id}>
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={nodeW}
                  height={nodeH}
                  rx={8}
                  fill="#FFFFFF"
                  stroke="#0284C7"
                  strokeWidth={1.4}
                />
                <text
                  x={pos.x + nodeW / 2}
                  y={pos.y + nodeH / 2 + 4}
                  textAnchor="middle"
                  className="fill-slate-900 text-[11.5px] font-medium"
                >
                  {shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

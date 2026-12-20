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
  const outgoingMap = new Map<string, ParsedEdge[]>();
  const incomingCount = new Map<string, number>();
  for (const n of parsed.nodes) {
    outgoingMap.set(n.id, []);
    incomingCount.set(n.id, 0);
  }
  for (const edge of parsed.edges) {
    outgoingMap.get(edge.from)?.push(edge);
    incomingCount.set(edge.to, (incomingCount.get(edge.to) ?? 0) + 1);
  }
  const nodeLabelMap = new Map(parsed.nodes.map((n) => [n.id, n.label]));

  // 判断是否为简单线性链（每节点出度<=1且入度<=1），线性链用编号步骤流，带分支则展示出边去向徽章
  const hasBranches = parsed.nodes.some((n) => (outgoingMap.get(n.id)?.length ?? 0) > 1);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2 font-medium text-sky-900">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          流程图 · {isLR ? "横向推进" : "纵向层级"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSource(true)}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5" />
            源码
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "已复制" : "复制"}
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div
          className={
            isLR
              ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
              : "mx-auto flex max-w-2xl flex-col gap-3"
          }
        >
          {parsed.nodes.map((node, idx) => {
            const outs = outgoingMap.get(node.id) ?? [];
            const isTerminal = outs.length === 0;
            const isDecision = node.label.includes("？") || node.label.includes("?") || outs.length > 1;
            return (
              <div
                key={node.id}
                className={`relative flex flex-col justify-between rounded-xl border bg-white p-3.5 transition-colors ${
                  isDecision
                    ? "border-amber-300 bg-amber-50/40"
                    : isTerminal
                      ? "border-emerald-300 bg-emerald-50/35"
                      : "border-sky-200"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isDecision
                        ? "bg-amber-100 text-amber-800"
                        : isTerminal
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="text-[13.5px] font-semibold leading-snug text-slate-900">
                    {node.label}
                  </div>
                </div>

                {outs.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                    {outs.map((edge, eIdx) => {
                      const targetLabel = nodeLabelMap.get(edge.to) ?? edge.to;
                      const targetIdx = parsed.nodes.findIndex((n) => n.id === edge.to);
                      return (
                        <span
                          key={`${edge.from}-${edge.to}-${eIdx}`}
                          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11.5px] leading-tight text-slate-700"
                        >
                          {edge.label ? (
                            <span className="font-semibold text-sky-800">{edge.label} →</span>
                          ) : (
                            <span className="text-slate-400">→</span>
                          )}
                          <span>
                            {hasBranches || targetIdx !== idx + 1
                              ? `${targetIdx >= 0 ? `#${targetIdx + 1} ` : ""}${targetLabel}`
                              : targetLabel}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import { useMemo } from "react";

interface FlowNode {
  id: string;
  label: string;
}

interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

interface SequenceMessage {
  from: string;
  to: string;
  label: string;
  dashed: boolean;
}

type ParsedMermaid =
  | { kind: "flow"; nodes: FlowNode[]; edges: FlowEdge[]; horizontal: boolean }
  | { kind: "sequence"; participants: FlowNode[]; messages: SequenceMessage[] };

function parseMermaid(raw: string): ParsedMermaid {
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("%%"));

  if (/^sequenceDiagram/i.test(lines[0] || "")) {
    const pMap = new Map<string, string>();
    const messages: SequenceMessage[] = [];
    const ensureParticipant = (id: string, label?: string) => {
      if (!pMap.has(id) || label) pMap.set(id, label || id);
    };
    for (const line of lines.slice(1)) {
      const partMatch = /^participant\s+([A-Za-z0-9_-]+)(?:\s+as\s+(.+))?$/i.exec(line);
      if (partMatch) {
        ensureParticipant(partMatch[1], partMatch[2]?.trim());
        continue;
      }
      const msgMatch = /^([A-Za-z0-9_-]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_-]+)\s*:\s*(.+)$/.exec(line);
      if (msgMatch) {
        const from = msgMatch[1];
        const to = msgMatch[3];
        ensureParticipant(from);
        ensureParticipant(to);
        messages.push({
          from,
          to,
          label: msgMatch[4].trim(),
          dashed: msgMatch[2].startsWith("--"),
        });
      }
    }
    return {
      kind: "sequence",
      participants: Array.from(pMap.entries()).map(([id, label]) => ({ id, label })),
      messages,
    };
  }

  const horizontal = /^flowchart\s+(LR|RL)/i.test(lines[0] || "") || /^graph\s+LR/i.test(lines[0] || "");
  const nodeMap = new Map<string, string>();
  const edges: FlowEdge[] = [];

  const registerNode = (token: string): string => {
    const m = /^([A-Za-z0-9_-]+)\s*(?:\[(.*?)\]|\((.*?)\)|\{(.*?)\})?$/.exec(token.trim());
    if (!m) return token.trim();
    const id = m[1];
    const label = (m[2] ?? m[3] ?? m[4] ?? nodeMap.get(id) ?? id).replace(/^["']|["']$/g, "");
    if (!nodeMap.has(id) || m[2] || m[3] || m[4]) {
      nodeMap.set(id, label);
    }
    return id;
  };

  for (const line of lines.slice(1)) {
    const edgeMatch = /^(.+?)\s*-->\s*(?:\|([^|]+)\|\s*)?(.+)$/.exec(line);
    if (edgeMatch) {
      const from = registerNode(edgeMatch[1]);
      const to = registerNode(edgeMatch[3]);
      edges.push({ from, to, label: edgeMatch[2]?.trim() });
    } else {
      registerNode(line);
    }
  }

  return {
    kind: "flow",
    nodes: Array.from(nodeMap.entries()).map(([id, label]) => ({ id, label })),
    edges,
    horizontal,
  };
}

/** 轻量 Mermaid 渲染器（支持 flowchart LR/TD 与 sequenceDiagram 时序图） */
export default function MermaidFlowPreview({ code }: { code: string }) {
  const parsed = useMemo(() => parseMermaid(code), [code]);

  if (parsed.kind === "sequence") {
    if (parsed.participants.length === 0) return null;
    const colW = 180;
    const width = Math.max(560, parsed.participants.length * colW);
    const height = 110 + parsed.messages.length * 46;
    const xPos = new Map<string, number>();
    parsed.participants.forEach((p, i) => {
      xPos.set(p.id, 90 + i * ((width - 180) / Math.max(1, parsed.participants.length - 1)));
    });

    return (
      <figure className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>MERMAID · 时序交互图</span>
          <span>{parsed.participants.length} 角色 · {parsed.messages.length} 消息</span>
        </div>
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full min-w-[520px]" role="img" aria-label="Mermaid 时序图">
          <defs>
            <marker id="mermaid-seq-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#0284C7" />
            </marker>
          </defs>
          {parsed.participants.map((p) => {
            const x = xPos.get(p.id)!;
            return (
              <g key={p.id}>
                <rect x={x - 58} y={14} width={116} height={34} rx={8} fill="#EFF6FF" stroke="#3B82F6" />
                <text x={x} y={35} textAnchor="middle" className="fill-slate-900 text-[11.5px] font-semibold">
                  {p.label}
                </text>
                <line x1={x} y1={48} x2={x} y2={height - 20} stroke="#CBD5E1" strokeDasharray="4 4" />
              </g>
            );
          })}
          {parsed.messages.map((m, i) => {
            const x1 = xPos.get(m.from)!;
            const x2 = xPos.get(m.to)!;
            const y = 78 + i * 44;
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y}
                  x2={x2}
                  y2={y}
                  stroke="#0284C7"
                  strokeWidth={1.6}
                  strokeDasharray={m.dashed ? "5 3" : undefined}
                  markerEnd="url(#mermaid-seq-arrow)"
                />
                <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" className="fill-slate-700 text-[11px]">
                  {m.label}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
    );
  }

  if (parsed.nodes.length === 0) return null;

  const horizontal = parsed.horizontal;
  const cols = horizontal ? parsed.nodes.length : 1;
  const width = horizontal ? Math.max(640, cols * 180) : 520;
  const height = horizontal ? 190 : Math.max(220, parsed.nodes.length * 76);

  const pos = new Map<string, { x: number; y: number }>();
  parsed.nodes.forEach((n, idx) => {
    if (horizontal) {
      pos.set(n.id, { x: 90 + idx * ((width - 180) / Math.max(1, cols - 1)), y: 95 });
    } else {
      pos.set(n.id, { x: width / 2, y: 48 + idx * 68 });
    }
  });

  return (
    <figure className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>MERMAID · 架构流程图</span>
        <span>{parsed.nodes.length} 节点 · {parsed.edges.length} 连线</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[520px]"
        role="img"
        aria-label="Mermaid 流程图"
      >
        <defs>
          <marker id="mermaid-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#0284C7" />
          </marker>
        </defs>
        {parsed.edges.map((e, idx) => {
          const p1 = pos.get(e.from);
          const p2 = pos.get(e.to);
          if (!p1 || !p2) return null;
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          return (
            <g key={idx}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#0284C7"
                strokeWidth={1.6}
                markerEnd="url(#mermaid-arrow)"
              />
              {e.label && (
                <text x={mx} y={my - 8} textAnchor="middle" className="fill-slate-600 text-[10.5px]">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {parsed.nodes.map((n) => {
          const p = pos.get(n.id)!;
          const boxW = Math.min(160, Math.max(100, n.label.length * 12 + 24));
          return (
            <g key={n.id} transform={`translate(${p.x - boxW / 2}, ${p.y - 20})`}>
              <rect width={boxW} height={40} rx={8} fill="#EFF6FF" stroke="#3B82F6" strokeWidth={1.3} />
              <text
                x={boxW / 2}
                y={24}
                textAnchor="middle"
                className="fill-slate-900 text-[11.5px] font-semibold"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

import { useMemo, useState } from "react";
import { hierarchy, tree } from "d3";

interface MindNode {
  id: string;
  name: string;
  children?: MindNode[];
}

function parseMarkdownToTree(raw: string): MindNode {
  const lines = raw
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  const root: MindNode = { id: "root", name: "知识结构", children: [] };
  const stack: Array<{ level: number; node: MindNode }> = [{ level: 0, node: root }];
  let seq = 0;

  for (const line of lines) {
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line.trim());
    const bulletMatch = /^(\s*)[-*]\s+(.+)$/.exec(line);
    let level = 1;
    let label = line.trim();
    if (headingMatch) {
      level = headingMatch[1].length;
      label = headingMatch[2].trim();
      if (level === 1 && stack.length === 1 && root.children?.length === 0) {
        root.name = label;
        continue;
      }
    } else if (bulletMatch) {
      level = Math.floor(bulletMatch[1].length / 2) + 2;
      label = bulletMatch[2].trim();
    } else {
      continue;
    }

    seq += 1;
    const newNode: MindNode = { id: `n-${seq}`, name: label, children: [] };
    while (stack.length > 1 && stack[stack.length - 1].level >= level) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].node;
    parent.children = parent.children || [];
    parent.children.push(newNode);
    stack.push({ level, node: newNode });
  }

  return root;
}

function pruneCollapsed(node: MindNode, collapsedIds: Set<string>): MindNode {
  if (!node.children || node.children.length === 0) {
    return { id: node.id, name: node.name };
  }
  if (collapsedIds.has(node.id)) {
    return { id: node.id, name: `${node.name} (+${node.children.length})` };
  }
  return {
    id: node.id,
    name: node.name,
    children: node.children.map((c) => pruneCollapsed(c, collapsedIds)),
  };
}

/** 基于 D3 tree() 的 Markmap 交互思维导图渲染器（支持点击节点折叠/展开） */
export default function MarkmapTree({ markdown }: { markdown: string }) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const rawTree = useMemo(() => parseMarkdownToTree(markdown), [markdown]);

  const layout = useMemo(() => {
    const pruned = pruneCollapsed(rawTree, collapsedIds);
    const root = hierarchy<MindNode>(pruned);
    const leafCount = Math.max(4, root.leaves().length);
    const height = Math.max(260, leafCount * 42);
    const width = 820;
    const treeLayout = tree<MindNode>().size([height - 40, width - 260]);
    const laidOut = treeLayout(root);
    return { laidOut, width, height };
  }, [rawTree, collapsedIds]);

  const toggleNode = (id: string, hasChildren: boolean) => {
    if (!hasChildren) return;
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const nodes = layout.laidOut.descendants();
  const links = layout.laidOut.links();

  return (
    <figure className="my-6 overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>MARKMAP · D3 交互思维导图（点击分支节点可折叠/展开）</span>
        <span>{nodes.length} 个可见节点</span>
      </div>
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="h-auto w-full min-w-[600px]"
        role="img"
        aria-label="Markmap 思维导图"
      >
        {links.map((link, idx) => {
          const sx = link.source.y + 90;
          const sy = link.source.x + 20;
          const tx = link.target.y + 90;
          const ty = link.target.x + 20;
          const mx = (sx + tx) / 2;
          return (
            <path
              key={idx}
              d={`M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ty}, ${tx} ${ty}`}
              fill="none"
              stroke="#94A3B8"
              strokeWidth={1.6}
            />
          );
        })}
        {nodes.map((node) => {
          const cx = node.y + 90;
          const cy = node.x + 20;
          const isRoot = node.depth === 0;
          const isCollapsed = collapsedIds.has(node.data.id);
          const hasChildren = Boolean(node.children?.length) || isCollapsed;
          return (
            <g
              key={node.data.id}
              transform={`translate(${cx},${cy})`}
              onClick={() => toggleNode(node.data.id, hasChildren)}
              className={hasChildren ? "cursor-pointer" : undefined}
            >
              <title>{node.data.name}</title>
              <circle
                r={isRoot ? 6 : 5}
                fill={isCollapsed ? "#F59E0B" : isRoot ? "#0284C7" : hasChildren ? "#0EA5E9" : "#10B981"}
              />
              <text
                x={isRoot ? -10 : 10}
                y={4}
                textAnchor={isRoot ? "end" : "start"}
                className="fill-slate-800 text-[12px] font-medium hover:fill-sky-700"
              >
                {node.data.name}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

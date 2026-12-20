import { extractWikilinks, type PersonalVaultItem } from "./personalVaultStore";

export type VaultGraphNodeKind = "note" | "broken";

export interface VaultGraphNode {
  id: string;
  kind: VaultGraphNodeKind;
  title: string;
  moduleCode: string;
  entryKind: string;
  inDegree: number;
  outDegree: number;
  isOrphan: boolean;
  tags: string[];
}

export interface VaultGraphEdge {
  id: string;
  source: string;
  target: string;
  broken: boolean;
}

export interface VaultGraphData {
  nodes: VaultGraphNode[];
  edges: VaultGraphEdge[];
  stats: {
    noteCount: number;
    edgeCount: number;
    orphanCount: number;
    brokenTargetCount: number;
  };
}

function normalizeTitle(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * 从个人知识库条目构建双链拓扑图数据（含孤岛标记与断链虚拟节点）。
 */
export function buildVaultGraphData(
  items: PersonalVaultItem[],
  options: { moduleFilter?: string; includeBrokenTargets?: boolean } = {}
): VaultGraphData {
  const includeBroken = options.includeBrokenTargets ?? true;
  const moduleFilter = options.moduleFilter && options.moduleFilter !== "all"
    ? options.moduleFilter
    : null;

  const activeItems = items.filter((item) => !item.archived);
  const filteredItems = moduleFilter
    ? activeItems.filter((item) => (item.moduleCode || "General") === moduleFilter)
    : activeItems;

  const byNormalizedTitle = new Map<string, PersonalVaultItem>();
  for (const item of activeItems) {
    const key = normalizeTitle(item.title);
    if (key && !byNormalizedTitle.has(key)) {
      byNormalizedTitle.set(key, item);
    }
  }

  const filteredIds = new Set(filteredItems.map((i) => i.id));
  const nodeMap = new Map<string, VaultGraphNode>();

  for (const item of filteredItems) {
    nodeMap.set(item.id, {
      id: item.id,
      kind: "note",
      title: item.title,
      moduleCode: item.moduleCode || "General",
      entryKind: item.entryKind || "concept",
      inDegree: 0,
      outDegree: 0,
      isOrphan: false,
      tags: item.tags || [],
    });
  }

  const edgeSet = new Set<string>();
  const edges: VaultGraphEdge[] = [];

  for (const item of filteredItems) {
    const links = extractWikilinks(`${item.personalNotes}\n${item.personalQuestions}`);
    for (const rawTarget of links) {
      const targetNorm = normalizeTitle(rawTarget);
      if (!targetNorm) continue;

      const matched = byNormalizedTitle.get(targetNorm);
      if (matched) {
        if (matched.id === item.id) continue;
        if (moduleFilter && !filteredIds.has(matched.id)) continue;

        const edgeKey = `${item.id}->${matched.id}`;
        if (edgeSet.has(edgeKey)) continue;
        edgeSet.add(edgeKey);
        edges.push({
          id: edgeKey,
          source: item.id,
          target: matched.id,
          broken: false,
        });
        const srcNode = nodeMap.get(item.id);
        const dstNode = nodeMap.get(matched.id);
        if (srcNode) srcNode.outDegree += 1;
        if (dstNode) dstNode.inDegree += 1;
      } else if (includeBroken) {
        const brokenId = `broken:${targetNorm}`;
        if (!nodeMap.has(brokenId)) {
          nodeMap.set(brokenId, {
            id: brokenId,
            kind: "broken",
            title: rawTarget.trim(),
            moduleCode: item.moduleCode || "General",
            entryKind: "broken",
            inDegree: 0,
            outDegree: 0,
            isOrphan: false,
            tags: [],
          });
        }
        const edgeKey = `${item.id}->${brokenId}`;
        if (edgeSet.has(edgeKey)) continue;
        edgeSet.add(edgeKey);
        edges.push({
          id: edgeKey,
          source: item.id,
          target: brokenId,
          broken: true,
        });
        const srcNode = nodeMap.get(item.id);
        const dstNode = nodeMap.get(brokenId);
        if (srcNode) srcNode.outDegree += 1;
        if (dstNode) dstNode.inDegree += 1;
      }
    }
  }

  let orphanCount = 0;
  let brokenTargetCount = 0;
  const nodes = Array.from(nodeMap.values()).map((node) => {
    if (node.kind === "broken") {
      brokenTargetCount += 1;
      return node;
    }
    const isOrphan = node.inDegree === 0 && node.outDegree === 0;
    if (isOrphan) orphanCount += 1;
    return { ...node, isOrphan };
  });

  return {
    nodes,
    edges,
    stats: {
      noteCount: filteredItems.length,
      edgeCount: edges.length,
      orphanCount,
      brokenTargetCount,
    },
  };
}
